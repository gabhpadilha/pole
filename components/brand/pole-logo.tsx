/**
 * A marca do Pole (direção A, "Grade de largada", aprovada em 2026-12-09).
 * O P tem a base da haste virando bandeira quadriculada; um quadrado só é vermelho.
 * Desenho e regras: `docs/marca/manual-de-marca.html`. Grade de 2 unidades, letras com 40 de altura.
 */

const P_FLAG =
  "M0 0H20A14 14 0 0 1 20 28H0Z M12 10H20A4 4 0 0 1 20 18H12Z M6 28H12V34H6Z M0 34H6V40H0Z";
const O =
  "M14 0H22A14 14 0 0 1 36 14V26A14 14 0 0 1 22 40H14A14 14 0 0 1 0 26V14A14 14 0 0 1 14 0Z M15 10H21A4 4 0 0 1 25 14V26A4 4 0 0 1 21 30H15A4 4 0 0 1 11 26V14A4 4 0 0 1 15 10Z";
const L = "M0 0H12V30H28V40H0Z";
const E = "M0 0H28V10H12V15H24V25H12V30H28V40H0Z";

type LogoProps = {
  className?: string;
  /** O quadrado vermelho da bandeira. Desligue em uma cor só (sobre o vermelho, gravado). */
  flag?: boolean;
  title?: string;
};

/** Logotipo POLE. Altura pelo `className` (ex.: `h-5 w-auto`); a cor vem de `currentColor`. */
export function PoleWordmark({ className, flag = true, title = "Pole" }: LogoProps) {
  return (
    <svg viewBox="0 0 141 40" className={className} role="img" aria-label={title} fill="currentColor">
      <g fillRule="evenodd">
        <path d={P_FLAG} />
        <path d={O} transform="translate(39 0)" />
        <path d={L} transform="translate(80 0)" />
        <path d={E} transform="translate(113 0)" />
      </g>
      {flag && <rect x="0" y="28" width="6" height="6" className="fill-kerb-red" />}
    </svg>
  );
}

/** Símbolo: o P sozinho. Para ícone, avatar e onde falta espaço. */
export function PoleSymbol({ className, flag = true, title = "Pole" }: LogoProps) {
  return (
    <svg viewBox="0 0 34 40" className={className} role="img" aria-label={title} fill="currentColor">
      <path d={P_FLAG} fillRule="evenodd" />
      {flag && <rect x="0" y="28" width="6" height="6" className="fill-kerb-red" />}
    </svg>
  );
}
