import html, pathlib
D = pathlib.Path(__file__).parent
IMG = (D / 'img').as_uri()

LOGO = '''<svg viewBox="0 0 141 40" class="{cls}" fill="currentColor"><g fill-rule="evenodd"><path d="M0 0H20A14 14 0 0 1 20 28H0Z M12 10H20A4 4 0 0 1 20 18H12Z M6 28H12V34H6Z M0 34H6V40H0Z"/><path transform="translate(39 0)" d="M14 0H22A14 14 0 0 1 36 14V26A14 14 0 0 1 22 40H14A14 14 0 0 1 0 26V14A14 14 0 0 1 14 0Z M15 10H21A4 4 0 0 1 25 14V26A4 4 0 0 1 21 30H15A4 4 0 0 1 11 26V14A4 4 0 0 1 15 10Z"/><path transform="translate(80 0)" d="M0 0H12V30H28V40H0Z"/><path transform="translate(113 0)" d="M0 0H28V10H12V15H24V25H12V30H28V40H0Z"/></g><rect y="28" width="6" height="6" fill="#E10600"/></svg>'''

CSS = '''
@page{size:A4;margin:16mm 16mm 18mm}
@page :first{margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:Archivo,Arial,sans-serif;font-size:10.5pt;line-height:1.5;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3,.disp{font-stretch:125%;font-weight:800;letter-spacing:-.02em;line-height:1.08;margin:0}
h2{font-size:22pt;margin:0 0 4mm}
h3{font-size:12.5pt;margin:6mm 0 2mm}
p{margin:0 0 2.6mm}
b{font-weight:700}
.cover{height:297mm;background:#000;color:#fff;margin:0;padding:28mm 22mm 40mm;position:relative;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}
.cover .lg{width:62mm;color:#fff}
.cover h1{font-size:46pt;margin-top:auto;position:relative;z-index:1}
.cover .sub,.cover .meta{position:relative;z-index:1}
.cover .sub{font-size:15pt;color:#a1a1a6;margin-top:6mm;max-width:130mm;line-height:1.35}
.cover .meta{margin-top:14mm;font-size:10pt;color:#8e8e93}
.cover .flag{position:absolute;left:0;right:0;bottom:0;height:22mm;background:conic-gradient(#fff 25%,#000 0 50%,#fff 0 75%,#000 0) 0 0/11mm 11mm;-webkit-mask-image:linear-gradient(90deg,#000,transparent 85%)}
.cover .bigp{position:absolute;right:-30mm;top:30mm;width:150mm;color:#151517}
.toc{page-break-after:always}
.toc ol{list-style:none;padding:0;margin:6mm 0 0;counter-reset:t}
.toc li{display:flex;gap:4mm;padding:3.2mm 0;border-bottom:.3mm solid #e5e5ea;font-size:12pt;counter-increment:t}
.toc li::before{content:counter(t);font-stretch:125%;font-weight:800;color:#E10600;width:9mm}
.toc li span{color:#6e6e73;margin-left:auto;font-size:10pt}
.chap{page-break-before:always}
.chap:first-of-type{page-break-before:auto}
.ch{display:flex;align-items:flex-end;gap:5mm;margin-bottom:5mm;padding-bottom:4mm;position:relative}
.ch::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2.4mm;background:conic-gradient(#111 25%,#fff 0 50%,#111 0 75%,#fff 0) 0 0/2.4mm 2.4mm;-webkit-mask-image:linear-gradient(90deg,#000 40%,transparent)}
.ch .n{font-stretch:125%;font-weight:800;font-size:40pt;line-height:.85;color:#E10600}
.ch h2{margin:0}
.lead{font-size:12pt;color:#333;margin-bottom:4mm}
.row{display:grid;grid-template-columns:1fr 54mm;gap:7mm;align-items:start;margin:3mm 0 4mm;break-inside:avoid}
.row.two{grid-template-columns:1fr 42mm 42mm;gap:5mm}
.fig{margin:0}
.fig img{width:100%;display:block;border-radius:4mm;border:.8mm solid #1c1c1e;background:#000}
.fig figcaption{font-size:8.5pt;color:#6e6e73;margin-top:1.6mm;line-height:1.3}
ol.steps{list-style:none;padding:0;margin:2mm 0 3mm;counter-reset:s}
ol.steps li{position:relative;padding:0 0 2.4mm 9mm;counter-increment:s;break-inside:avoid}
ol.steps li::before{content:counter(s);position:absolute;left:0;top:.2mm;width:6mm;height:6mm;border-radius:1.2mm;background:#111;color:#fff;font-weight:800;font-size:8.5pt;display:grid;place-items:center;font-stretch:125%}
ul{margin:1mm 0 3mm;padding-left:5mm}
ul li{margin-bottom:1.2mm}
.box{border-radius:2.5mm;padding:3.4mm 4mm;margin:3mm 0;break-inside:avoid;font-size:10pt}
.box b.t{display:block;font-stretch:125%;font-weight:800;font-size:10pt;margin-bottom:1mm}
.tip{background:#f2f2f4;border-left:1.4mm solid #111}
.warn{background:#fff1f0;border-left:1.4mm solid #E10600}
table{width:100%;border-collapse:collapse;margin:2mm 0 4mm;font-size:9.5pt;break-inside:avoid}
th{text-align:left;font-weight:700;border-bottom:.5mm solid #111;padding:1.8mm 2mm}
td{border-bottom:.3mm solid #e5e5ea;padding:1.8mm 2mm;vertical-align:top}
td.n,th.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
code{font-family:Archivo,Arial,sans-serif;font-weight:700;background:#f2f2f4;padding:.2mm 1.2mm;border-radius:1mm}
.ui{font-weight:700}
.kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:3mm 0 4mm}
.kpi div{border:.3mm solid #d1d1d6;border-radius:2.5mm;padding:3mm}
.kpi b{display:block;font-stretch:125%;font-weight:800;font-size:16pt;line-height:1}
.kpi span{font-size:8.5pt;color:#6e6e73}
.check li{list-style:none;position:relative;padding-left:6mm}
.check li::before{content:"";position:absolute;left:0;top:1.4mm;width:3mm;height:3mm;border:.4mm solid #111;border-radius:.6mm}
.faq h3{font-size:11pt;margin:4.5mm 0 1.2mm}
.end{margin-top:10mm;padding-top:4mm;border-top:.3mm solid #e5e5ea;color:#6e6e73;font-size:9pt}
'''

def esc(s): return s
def fig(name, cap=''):
    return f'<figure class="fig"><img src="{IMG}/{name}.jpg">' + (f'<figcaption>{cap}</figcaption>' if cap else '') + '</figure>'
def row(text, *figs):
    cls = 'row two' if len(figs) == 2 else 'row'
    return f'<div class="{cls}"><div>{text}</div>{"".join(figs)}</div>'
def steps(items): return '<ol class="steps">' + ''.join(f'<li>{i}</li>' for i in items) + '</ol>'
def ul(items, cls=''): return f'<ul class="{cls}">' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'
def tip(t, title='Dica'): return f'<div class="box tip"><b class="t">{title}</b>{t}</div>'
def warn(t, title='Atenção'): return f'<div class="box warn"><b class="t">{title}</b>{t}</div>'
def table(head, rows, num=()):
    h = ''.join(f'<th class="{"n" if i in num else ""}">{c}</th>' for i, c in enumerate(head))
    b = ''.join('<tr>' + ''.join(f'<td class="{"n" if i in num else ""}">{c}</td>' for i, c in enumerate(r)) + '</tr>' for r in rows)
    return f'<table><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'
def chap(n, title, body, lead=''):
    l = f'<p class="lead">{lead}</p>' if lead else ''
    return f'<section class="chap"><div class="ch"><span class="n">{n}</span><h2>{title}</h2></div>{l}{body}</section>'

def doc(title, sub, chapters, tocs):
    cover = f'''<div class="cover">{LOGO.format(cls="lg")}<svg class="bigp" viewBox="0 0 34 40" fill="currentColor"><path fill-rule="evenodd" d="M0 0H20A14 14 0 0 1 20 28H0Z M12 10H20A4 4 0 0 1 20 18H12Z M6 28H12V34H6Z M0 34H6V40H0Z"/></svg>
<h1>{title}</h1><div class="sub">{sub}</div><div class="meta">Versão 1 · dezembro de 2026</div><div class="flag"></div></div>'''
    toc = '<section class="toc"><h2>Neste guia</h2><ol>' + ''.join(f'<li>{t}</li>' for t in tocs) + '</ol><p class="end">As telas deste guia usam dados de exemplo: nomes, vendas e notas são fictícios.</p></section>'
    return f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>{title}</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>{cover}{toc}{"".join(chapters)}</body></html>'''
