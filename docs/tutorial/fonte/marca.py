from build import *

CSS_EXTRA = '''
.wide{margin:3mm 0 4mm;break-inside:avoid}
.wide img{width:100%;display:block;border-radius:3mm;background:#000}
.wide figcaption{font-size:8.5pt;color:#6e6e73;margin-top:1.6mm}
.sw{display:grid;grid-template-columns:repeat(5,1fr);gap:3mm;margin:3mm 0 4mm;break-inside:avoid}
.sw div{border:.3mm solid #d1d1d6;border-radius:2.5mm;overflow:hidden;font-size:8.5pt;line-height:1.35}
.sw i{display:block;height:20mm}
.sw p{margin:0;padding:2mm 2.4mm}
.sw b{display:block;font-size:9pt}
.ratio{display:flex;height:10mm;border-radius:2mm;overflow:hidden;margin:2mm 0 4mm;border:.3mm solid #d1d1d6;font-size:8pt;font-weight:700}
.ratio span{display:flex;align-items:center;padding-left:2.4mm}
.dot{display:inline-block;width:3.6mm;height:3.6mm;border-radius:.8mm;vertical-align:-.6mm;margin-right:1.6mm;border:.2mm solid #00000033}
.spec{font-stretch:125%;font-weight:800;letter-spacing:-.02em;line-height:1}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin:3mm 0;break-inside:avoid}
.duo .fig img{border:0}
.ok,.no{border-radius:2.5mm;padding:3mm 4mm;font-size:10pt;break-inside:avoid}
.ok{background:#f0fbf3;border-left:1.4mm solid #34C759}
.no{background:#fff1f0;border-left:1.4mm solid #E10600;color:#6e6e73}
'''
import build
build.CSS += CSS_EXTRA

def figw(name, cap=''):
    return f'<figure class="wide"><img src="{IMG}/{name}.jpg">' + (f'<figcaption>{cap}</figcaption>' if cap else '') + '</figure>'
def figp(name, cap=''):
    return f'<figure class="fig"><img src="{IMG}/{name}.jpg" style="border:0">' + (f'<figcaption>{cap}</figcaption>' if cap else '') + '</figure>'
def sw(cols):
    return '<div class="sw">' + ''.join(f'<div><i style="background:{h}"></i><p><b>{n}</b>{h}<br>RGB {int(h[1:3],16)} {int(h[3:5],16)} {int(h[5:7],16)}<br><span style="color:#6e6e73">{u}</span></p></div>' for n, h, u in cols) + '</div>'
def dot(h): return f'<span class="dot" style="background:{h}"></span>'

C = []

C.append(chap(1, 'A marca', '''
<p>O Pole transforma as vendas da loja numa corrida. A marca precisa parecer uma <b>equipe de fábrica</b>: sóbria, rápida e confiável para o dono da concessionária, e divertida para o vendedor que abre o app todo dia.</p>
''' + '<div style="background:#000;color:#fff;border-radius:3mm;padding:16mm 14mm;margin:3mm 0 4mm;display:flex;align-items:flex-end;justify-content:space-between">' + LOGO.format(cls='x').replace('<svg ','<svg style="height:22mm" ') + '<span style="color:#8e8e93;font-size:10pt">Corrida de vendas</span></div>' + '''
<h3>O conceito: Grade de largada</h3>
<p>O logo é o <b>P de pole position</b>, com a base da haste virando bandeira quadriculada: a linha de chegada dentro da letra. Preto, branco e um vermelho só, para quem lidera.</p>
<h3>Os quatro princípios</h3>
''' + table(['Princípio', 'Na prática'], [
    ['Sóbria como uma equipe de fábrica', 'Preto, branco e muito espaço. Nada de gradiente colorido, brilho ou excesso de ícones.'],
    ['Um vermelho só, raro de propósito', 'O vermelho marca o que importa agora: o líder, o botão principal e o que está ao vivo.'],
    ['O quadriculado é a assinatura', 'Aparece em pouco lugar, e por isso é reconhecido: bandeira, faixas de destaque, conquistas.'],
    ['Legível do ícone à porta da loja', 'O mesmo desenho funciona em 16 px no navegador e num adesivo de 1 metro.'],
]) + tip('A marca é neutra de propósito. Os eventos do mês (como a Temporada 90) trazem as cores e o clima de cada época por cima dela, sem mudar o logo. Veja o capítulo 11.', 'Por que neutra'),
'Este guia mostra como usar a identidade visual do Pole: logo, cores, letras, grafismos e o jeito de falar. Vale para o app, para materiais da loja e para apresentações.'))

C.append(chap(2, 'O logo', '''
<p>O logo tem três formas. Use sempre o arquivo original; nunca redesenhe nem escreva "Pole" com uma fonte qualquer no lugar dele.</p>
''' + figw('m-logos', 'As três formas do logo e as três versões de cor.') + table(['Forma', 'Quando usar'], [
    ['<b>Símbolo</b> (o P)', 'Ícone do app, favicon, avatar da loja nas redes, onde o espaço é pequeno ou quadrado.'],
    ['<b>Logotipo</b> (POLE)', 'Topo das telas, capas, materiais impressos, fachada, adesivo.'],
    ['<b>Assinatura</b> (POLE + "Corrida de vendas")', 'Apresentações, propostas para concessionárias e montadoras, impressos de divulgação.'],
]) + table(['Versão de cor', 'Fundo'], [
    ['Branco com o quadrado vermelho', 'Preto ou foto escura. É a versão principal.'],
    ['Preto com o quadrado vermelho (positivo)', 'Branco ou papel claro.'],
    ['Todo branco (sobre a cor)', 'Sobre o vermelho largada. O quadrado vermelho some.'],
    ['Uma cor só', 'Gravação, bordado, carimbo, vinil de uma cor.'],
]) + tip('No app, o logo vem dos componentes <code>PoleWordmark</code> e <code>PoleSymbol</code> (<code>components/brand/pole-logo.tsx</code>). No material impresso, use os arquivos em <code>docs/marca/</code>.', 'Onde estão os arquivos')))

C.append(chap(3, 'Construção', row('''
<p>Tudo sai de uma <b>grade de 2 unidades</b>. A haste do P mede 12 unidades: essa é a medida <b>x</b>, que define a área de proteção.</p>
<h3>Área de proteção</h3>
<p>Deixe livre, em volta do logo, um espaço igual à largura da haste do P (<b>x</b>). Nada de texto, borda ou foto dentro dela.</p>
<h3>Tamanho mínimo</h3>
''' + table(['', 'Digital', 'Impresso'], [['Símbolo', '16 px', '6 mm'], ['Logotipo', '64 px de largura', '20 mm de largura']], num=(1, 2)) + '''
<h3>Curvas e cantos</h3>
<p>A barriga do P e o O usam raio de 14 unidades por fora e 4 por dentro. As letras retas (L e E) têm cantos vivos.</p>
<h3>O quadriculado do P</h3>
<p>Módulos de 6 unidades, em escada. Um só quadrado é vermelho: o do canto, onde a haste encontra a bandeira. Ele nunca muda de lugar nem de cor (só some na versão de uma cor).</p>
''', figp('m-grid-fig', 'A grade de construção do símbolo e a medida x.')).replace('class="row"', 'class="row" style="grid-template-columns:1fr 80mm"')))

C.append(chap(4, 'Usos incorretos', '''
<p>O logo sempre aparece <b>inteiro</b>, <b>nas cores da paleta</b> e sobre <b>fundo liso ou foto escura</b>.</p>
''' + figw('m-donts', 'Seis erros comuns.') + ul([
    '<b>Não esticar</b> nem achatar: mantenha a proporção.',
    '<b>Não trocar as cores</b>: só branco, preto e o vermelho largada.',
    '<b>Não usar só o contorno</b>: o logo é sempre cheio.',
    '<b>Não pôr brilho, sombra ou efeito</b> por cima.',
    '<b>Não girar</b>: o logo fica na horizontal.',
    '<b>Não usar sobre fundo confuso</b>: listras, fotos claras ou cheias de detalhe.',
    '<b>Não escrever "Pole." em texto</b> no lugar do logo.',
])))

C.append(chap(5, 'Cores', '''
<p>Preto e branco carregam a marca. O <b>vermelho largada</b> é raro de propósito: aparece só no líder, no botão principal e no que está ao vivo.</p>
<h3>Paleta principal</h3>
''' + sw([['Preto pit', '#000000', 'Fundo de tudo'], ['Branco bandeira', '#FFFFFF', 'Logo, títulos e números'], ['Vermelho largada', '#E10600', 'Líder, botão principal, ao vivo'], ['Asfalto', '#1C1C1E', 'Painéis e cartões'], ['Concreto', '#8E8E93', 'Texto de apoio']]) + '''
<h3>Proporção numa tela típica</h3>
<div class="ratio"><span style="flex:60;background:#000;color:#fff">Preto 60%</span><span style="flex:22;background:#1C1C1E;color:#fff">Asfalto 22%</span><span style="flex:12;background:#fff;color:#000">Branco 12%</span><span style="flex:6;background:#E10600;color:#fff"></span></div>
<p>O vermelho fica perto de <b>6%</b> da tela. Se ele aparece em todo canto, deixa de chamar atenção.</p>
<h3>Cores de uso fixo</h3>
''' + table(['Cor', 'Hex', 'Só para'], [
    [dot('#F5C542') + 'Ouro', '#F5C542', '1º lugar e tier Elite'],
    [dot('#C5CEDB') + 'Prata', '#C5CEDB', '2º lugar e tier Pista'],
    [dot('#D08C4E') + 'Bronze', '#D08C4E', '3º lugar'],
    [dot('#34C759') + 'Subiu', '#34C759', 'Quem ganhou posição, valor positivo'],
    [dot('#FF8A80') + 'Caiu', '#FF8A80', 'Erro e queda'],
]) + warn('Ouro, prata e bronze só no pódio e nos tiers. O piloto não tem cor própria: ele é reconhecido pela foto, pelo número e pelo nome.', 'Regra') + '''
<div style="break-inside:avoid"><h3>Cores das raridades</h3>
<p>Usadas só nos pacotes, no verso das cartas e nos selos de raridade.</p>
''' + table(['Raridade', 'Acento', 'Fundo da placa'], [
    [dot('#AAB8C6') + 'Comum', '#AAB8C6', '#1C1C1E'],
    [dot('#5696FF') + 'Rara', '#5696FF', '#0C1A38'],
    [dot('#B870FF') + 'Épica', '#B870FF', '#1F0C36'],
    [dot('#FFAD33') + 'Lendária', '#FFAD33', '#3A2205'],
]) + '''</div>
<h3>No código</h3>
''' + table(['Token', 'Valor', 'Uso'], [
    ['<code>night</code>', '#000000', 'Fundo das telas'],
    ['<code>surface-1</code> · <code>surface-2</code>', '#121214 · #1C1C1E', 'Painéis e cartões'],
    ['<code>line</code>', '#2C2C30', 'Bordas e divisórias'],
    ['<code>ink</code> · <code>muted</code>', '#FFFFFF · #8E8E93', 'Texto e texto de apoio'],
    ['<code>kerb-red</code>', '#E10600', 'O vermelho da marca'],
    ['<code>gold</code> · <code>silver</code> · <code>bronze</code>', '', 'Pódio e tiers'],
    ['<code>gain</code> · <code>danger</code>', '#34C759 · #FF8A80', 'Subiu · erro e queda'],
]) + '<p style="color:#6e6e73;font-size:9pt">Os tokens ficam no bloco <code>@theme</code> de <code>app/globals.css</code>. O app só tem tema escuro.</p>'))

C.append(chap(6, 'Tipografia', row('''
<p>Uma família só, como num caderno técnico: <b>Archivo</b>. Ela é gratuita (Google Fonts, licença aberta) e tem larguras variáveis.</p>
''' + table(['Estilo', 'Configuração', 'Para quê'], [
    ['<span class="spec" style="font-size:13pt">Display</span>', 'Archivo 125% · 800', 'Títulos, números de corrida, posição, nota'],
    ['<b>Corpo</b>', 'Archivo 100% · 400 a 700', 'Textos, listas, botões'],
]) + '''
<h3>Escala no app</h3>
''' + table(['Nível', 'Uso', 'Tamanho'], [
    ['Display', 'Número de corrida, posição', '56 a 128 px'],
    ['Título', 'Nome da tela, nome do GP', '32 px'],
    ['Subtítulo', 'Títulos de seção', '20 px'],
    ['Corpo', 'Texto e listas', '16 px'],
    ['Legenda', 'Rótulos e apoio', '12 a 13 px'],
], num=(2,)) + ul([
    '<b>Piso de 12 px</b> em todo texto que precisa ser lido.',
    'Números sempre em <b>algarismos de largura fixa</b> (<code>tabular-nums</code>), para a classificação não "dançar".',
    'No código: a classe <code>race</code> para o display.',
]) + '''
<h3>Fontes de uso restrito</h3>
''' + table(['Fonte', 'Só em'], [
    ['<b>Anybody itálica</b> (<code>race-retro</code>)', 'Peças do evento Temporada 90'],
    ['<b>Yellowtail</b> (<code>font-script</code>)', 'A assinatura do primeiro nome na carta do piloto'],
]), figp('m-scale', 'A escala do display ao texto de apoio.'))))

C.append(chap(7, 'Grafismos', '''
''' + figw('m-grafs', 'Quadriculado, placa de número e selos de tier.') + '''
<h3>O quadriculado</h3>
<p>É o grafismo da marca. Entra <b>inteiro só na bandeira</b> de fim de GP e nas capas; no resto, aparece como uma <b>escada que se desfaz</b> da esquerda para a direita, igual à base do P.</p>
''' + table(['Use em', 'Não use em'], [
    ['A faixa no topo dos cartões do GP', 'Fundo de tela inteira'],
    ['A bandeira de encerramento e a revelação do pódio', 'Botões e campos de formulário'],
    ['Avisos de conquista', 'Mais de uma vez no mesmo cartão'],
    ['Capas de pacote, verso da carta e materiais', 'Atrás de textos longos'],
]) + '''
<h3>A placa de número</h3>
<p>Branca, com o número em preto e a escada quadriculada no canto. Vai na carta, na lista e no balão da pista. Não leva a cor de ninguém.</p>
<h3>Os selos de tier</h3>
<p><b>Rua</b>, <b>Pista</b> e <b>Elite</b>, com a cor fixa de cada um (concreto, prata e ouro). A carta inteira segue a cor do tier.</p>
'''))

C.append(chap(8, 'Ícone do app', ('''
<p>O ícone é o <b>símbolo branco sobre preto</b>, com o quadrado vermelho no canto. Em fundo claro, a versão invertida.</p>
''' + table(['Arquivo', 'Para quê'], [
    ['<code>app/icon.svg</code>', 'Ícone do navegador (vetor)'],
    ['<code>app/apple-icon.png</code>', 'Tela de início do iPhone (180 px)'],
    ['<code>app/favicon.ico</code>', 'Navegadores antigos (16 a 48 px)'],
]) + ul([
    'Não ponha texto, borda ou brilho no ícone.',
    'O P fica centralizado, ocupando cerca de 60% da altura.',
    'Os cantos arredondados vêm do sistema do celular; o arquivo é quadrado.',
]) + figw('m-icons', 'O ícone em 120, 76 e 40 px, e sobre fundo claro.'))))

C.append(chap(9, 'A marca no app', '''
<p>O app é a principal aplicação da marca. Estas são as regras que valem para toda tela:</p>
''' + row(ul([
    '<b>Só tema escuro.</b> Fundo preto puro, painéis asfalto, texto de apoio concreto.',
    '<b>Logo no topo</b>, à esquerda, sempre o logotipo inteiro.',
    '<b>O vermelho</b> no botão principal de cada tela (um só), no líder e no que está ao vivo.',
    '<b>Títulos em display</b> (Archivo 125%), textos em Archivo normal.',
    '<b>Quadriculado</b> só nos destaques: a faixa do GP, a bandeira e as conquistas.',
    '<b>Toque</b> de pelo menos 44 px; barra de baixo com 64 px.',
    '<b>Foco visível</b> e movimento reduzido para quem pede.',
    '<b>Sem rolagem lateral</b>; tudo pensado primeiro no celular.',
]), fig('s-inicio1', 'O Início do vendedor.'), fig('s-gp1', 'A corrida ao vivo.')) + row('''
<h3>A carta do piloto</h3>
<p>A carta junta foto, número, nome, nota geral e tier. A <b>cor da carta é a do tier</b>; o carro mantém a pintura original da arte. O primeiro nome vai em assinatura (Yellowtail), e a placa de número é branca com número preto.</p>
<h3>A Gestão</h3>
<p>As telas do gerente usam o mesmo visual, com mais formulário e menos grafismo. Nada de cor nova para "área administrativa".</p>
''', fig('s-stats1', 'A carta e os números.'), fig('g-gestao', 'A Gestão.'))))

C.append(chap(10, 'Pacotes e verso da carta', '''
<p>As peças do jogo usam a marca com a <b>cor da raridade</b> como acento. O preto, o logo e o quadriculado continuam os mesmos.</p>
''' + figw('m-previa-pacotes', 'Capas dos pacotes: Comum, Raro, Épico e Lendário.') + row('''
<h3>Capa do pacote</h3>
''' + ul([
    'Faixa quadriculada em cima, com o topo serrilhado de embalagem.',
    'Logotipo no alto, à esquerda, e o P grande e escuro ao fundo.',
    'O nome da raridade em display, na cor do acento.',
    'Escada quadriculada e uma barra na cor da raridade embaixo.',
]) + '''
<h3>Verso da carta</h3>
''' + ul([
    'O símbolo grande no centro e o logotipo embaixo.',
    'Fundo na cor de placa da raridade, com quadriculado que some para cima.',
    'Borda e brilho na cor do acento.',
]) + tip('Os pacotes e o verso são componentes do app (<code>components/pack-cover.tsx</code> e <code>components/card-back.tsx</code>): mudam sozinhos com a raridade.', 'No código'), figp('m-previa-verso', 'Verso da carta nas quatro raridades.'))))

C.append(chap(11, 'Fora do app e temas de evento', row('''
<h3>Material da loja</h3>
<p>Abertura do app, crachá do vendedor, cartazes da corrida no mural e apresentações seguem a mesma receita: <b>fundo preto, logotipo branco, um vermelho só e o quadriculado em escada</b>.</p>
''' + ul([
    'Crachá: foto, primeiro nome grande, número na placa branca e o símbolo.',
    'Apresentação para a concessionária: a assinatura com "Corrida de vendas" na capa.',
    'Impresso em papel claro: use o logo positivo (preto).',
]), figp('m-ph-splash', 'Abertura do app.'), figp('m-ph-badge', 'Crachá do vendedor.')) + '''
<h3>Temas de evento</h3>
<p>Cada evento do mês pode ter a sua pele (hoje, a <b>Temporada 90</b>, retrô anos 90). O tema fica <b>por cima</b> da marca e não mexe nela.</p>
''' + table(['Pode no evento', 'Não pode no evento'], [
    ['Fonte própria do tema (Anybody itálica na Temporada 90)', 'Mudar o logo, as cores dele ou o quadrado vermelho'],
    ['Cores extras nas peças do evento: carta, pacote, banner', 'Trocar o fundo preto do app ou o vermelho dos botões'],
    ['Grafismo próprio (a <code>zebra</code> da Temporada 90)', 'Usar o grafismo do evento fora das peças do evento'],
]) + tip('Quando o evento acaba, a pele sai e a marca continua igual. Assim ela não envelhece.', 'Por quê')))

C.append(chap(12, 'O jeito de falar', '''
<p>O Pole fala como o <b>rádio da equipe</b>: curto, direto e sempre com a próxima ação.</p>
''' + table(['Assim', 'Assim não'], [
    ['Você subiu para P3. Faltam 2 carros para o pódio.', 'Parabéns!!! Você está arrasando no ranking!'],
    ['Não deu para salvar. Confira a conexão e tente de novo.', 'Erro 500: falha na requisição.'],
    ['GP de Dezembro encerrado. Veja o pódio.', 'O período foi finalizado com sucesso.'],
    ['Sua carta subiu para o tier Pista.', 'Sua cartinha evoluiu de nível!'],
]) + '''
<h3>Vocabulário</h3>
''' + table(['Use', 'Em vez de'], [
    ['GP', 'mês, período, campeonato'],
    ['nota do mês', 'pontuação, score'],
    ['nota geral', 'média, rating'],
    ['piloto ou vendedor', 'usuário, colaborador'],
    ['carta', 'cartinha, card'],
    ['tier (Rua, Pista, Elite)', 'nível, liga'],
    ['Gestão', 'admin, painel'],
]) + ul([
    'Sempre em português do Brasil, sem termos técnicos.',
    'Erros dizem o que fazer ("Tente outra foto"), nunca o código do erro.',
    'Sem exclamação dupla e sem diminutivo.',
    'As telas não explicam regra; a explicação fica em Como funciona.',
])))

C.append(chap(13, 'Lista de conferência', '''
<p>Antes de publicar uma tela, um cartaz ou uma apresentação, confira:</p>
''' + ul([
    'O logo é o arquivo original, inteiro, sem efeito, com a área de proteção livre.',
    'O fundo é preto liso (ou claro com o logo positivo).',
    'Há um vermelho só, e ele marca o que mais importa.',
    'Ouro, prata e bronze aparecem só no pódio e nos tiers.',
    'Títulos em Archivo larga e pesada; texto em Archivo; nada menor que 12 px.',
    'O quadriculado aparece no máximo uma vez, como destaque.',
    'O texto é curto, em pt-BR, com a próxima ação e o vocabulário do Pole.',
    'Peça de evento? A pele do evento está só nela, e a marca ficou intacta.',
], 'check') + '<p class="end">Pole · Guia de identidade visual, versão 1, dezembro de 2026. Base: o manual de marca aprovado em 9 de dezembro de 2026 (direção A, Grade de largada).</p>'))

out = doc('Guia de identidade visual', 'Logo, cores, letras, grafismos e o jeito de falar do Pole. Para o app, a loja e as apresentações.', C, [
    'A marca', 'O logo', 'Construção', 'Usos incorretos', 'Cores', 'Tipografia', 'Grafismos', 'Ícone do app',
    'A marca no app', 'Pacotes e verso da carta', 'Fora do app e temas de evento', 'O jeito de falar', 'Lista de conferência'])
out = out.replace('<p class="end">As telas deste guia usam dados de exemplo: nomes, vendas e notas são fictícios.</p>', '<p class="end">As telas e peças deste guia usam dados de exemplo: nomes e notas são fictícios.</p>')
(D / 'guia-de-identidade-visual.html').write_text(out)
