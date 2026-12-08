"use client";

import { useEffect, useRef } from "react";

type ArrivalVideoProps = {
  /** MP4 com a cor em cima e a transparência (em cinza) embaixo. */
  src: string;
  /** Último quadro com transparência: aparece antes do play e no movimento reduzido. */
  poster: string;
  /** Largura ÷ altura de uma metade do vídeo. */
  aspect: number;
  /** Quando o vídeo começa, em ms depois de montar. */
  delay: number;
  reduced: boolean;
  /** Chamado quando o vídeo acaba (o carro parou). */
  onEnd?: () => void;
};

const VERTEX = `attribute vec2 p;varying vec2 uv;void main(){uv=vec2((p.x+1.)/2.,(1.-p.y)/2.);gl_Position=vec4(p,0.,1.);}`;
const FRAGMENT = `precision mediump float;varying vec2 uv;uniform sampler2D v;
void main(){vec3 c=texture2D(v,vec2(uv.x,uv.y*.5)).rgb;float a=texture2D(v,vec2(uv.x,.5+uv.y*.5)).r;gl_FragColor=vec4(c,a);}`;

/**
 * Toca o vídeo do carro com fundo transparente. O vídeo é um MP4 comum (toca em qualquer
 * celular, inclusive iPhone) com a transparência na metade de baixo; o WebGL junta as duas
 * metades num canvas. Sem WebGL ou com movimento reduzido, mostra o carro parado.
 */
export function ArrivalVideo({ src, poster, aspect, delay, reduced, onEnd }: ArrivalVideoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const endRef = useRef(onEnd);
  useEffect(() => {
    endRef.current = onEnd;
  });

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { premultipliedAlpha: true, alpha: true });
    if (!canvas || !gl) return;

    const shader = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    // A cor já vem multiplicada pela transparência: soma direto.
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.crossOrigin = "anonymous";

    let raf = 0;
    let started = false;
    const draw = () => {
      if (video.readyState >= 2) {
        if (canvas.width !== video.videoWidth) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight / 2;
          gl.viewport(0, 0, canvas.width, canvas.height);
        }
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!started && video.currentTime > 0) {
          started = true;
          canvas.style.opacity = "1";
          if (posterRef.current) posterRef.current.style.opacity = "0";
        }
      }
      if (!video.ended) schedule();
    };
    // Desenha cada quadro do vídeo quando ele fica pronto (sem pular nem repetir);
    // navegador antigo cai no requestAnimationFrame.
    const schedule = () => {
      if ("requestVideoFrameCallback" in video) video.requestVideoFrameCallback(draw);
      else raf = requestAnimationFrame(draw);
    };
    const finish = () => {
      // Fica no último quadro: o pôster é o mesmo quadro, mais nítido.
      if (posterRef.current) posterRef.current.style.opacity = "1";
      canvas.style.opacity = "0";
      endRef.current?.();
    };
    video.addEventListener("ended", finish);

    // Baixa o vídeo inteiro antes (sem isso, no 4G ele para no meio esperando chegar)
    // e só dá o play quando ele pode tocar até o fim sem pausa.
    let cancelled = false;
    let url = "";
    const ready = fetch(src)
      .then((response) => response.blob())
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        video.src = url;
        return new Promise<void>((resolve) => {
          if (video.readyState >= 4) resolve();
          else video.addEventListener("canplaythrough", () => resolve(), { once: true });
        });
      });
    const showStill = () => {
      if (posterRef.current) posterRef.current.style.opacity = "1";
    };

    const timer = window.setTimeout(() => {
      ready
        .then(() => {
          if (cancelled) return;
          schedule();
          // Sem autoplay: mostra o carro parado.
          return video.play().catch(showStill);
        })
        .catch(showStill);
    }, delay);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      video.removeEventListener("ended", finish);
      video.pause();
      video.removeAttribute("src");
      video.load();
      if (url) URL.revokeObjectURL(url);
    };
  }, [src, delay, reduced]);

  return (
    <div className="relative" style={{ aspectRatio: aspect }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={posterRef}
        src={poster}
        alt=""
        className="absolute inset-0 size-full"
        style={{ opacity: reduced ? 1 : 0 }}
      />
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full opacity-0" />
    </div>
  );
}
