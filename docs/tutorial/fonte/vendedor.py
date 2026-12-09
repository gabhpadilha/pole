from build import *

C = []

C.append(chap(1, 'Bem-vindo ao Pole', row('''
<p>No Pole, as vendas da loja viram uma corrida. <b>Cada mês é um Grande Prêmio (GP)</b> e você é um piloto, com número de corrida. Cada venda que o gerente lança faz o seu carro andar na pista.</p>
<h3>Como se ganha</h3>
''' + ul([
    '<b>Nota do mês:</b> decide a corrida. Quem tiver a maior nota no fim do mês vence o GP; 2º e 3º sobem no pódio.',
    '<b>Nota geral:</b> a média das suas notas de todos os meses. Ela vai na sua carta e não zera na virada do mês.',
    '<b>Fichas:</b> as vendas e as missões rendem fichas. Com elas você abre pacotes de carros no Box.',
]) + '''
<h3>A régua da nota</h3>
<p>É igual nota de escola: <b>bateu a meta, tirou 70. Chegou no recorde da loja, tirou 100.</b></p>
''' + table(['Estatística', 'O que conta'], [
    ['Carros', 'Quantos carros você vendeu no mês. É o que mais pesa.'],
    ['Acessórios', 'Quanto vendeu em acessórios, quantos carros saíram com acessório e o valor por carro.'],
    ['F&I', 'Quantos dos seus carros foram financiados pela loja.'],
]) + '<p>As metas e os pesos são definidos pelo gerente da sua loja. Os números de agora ficam em <b>Eu → Como funciona o Pole</b>.</p>',
    fig('s-inicio1', 'O Início: sua posição, a nota do mês e a sua carta.')),
    'Este guia mostra tudo o que você faz no app, tela por tela.'))

C.append(chap(2, 'Primeiro acesso e sua foto', row('''
<h3>Entrar</h3>
''' + steps([
    'O gerente manda pelo WhatsApp o seu <b>usuário</b> e a sua <b>senha</b>.',
    'Abra o endereço do Pole no celular, digite os dois e toque em <span class="ui">Entrar</span>.',
    'Troque a senha: aba <span class="ui">Eu</span> → <span class="ui">Trocar a minha senha</span> (pelo menos 8 caracteres).',
]) + tip('Esqueceu a senha? Peça uma nova ao gerente.') + '''
<h3>Pôr a sua foto na carta</h3>
''' + steps([
    'Aba <span class="ui">Eu</span> → <span class="ui">Colocar foto</span>.',
    'Escolha uma foto do peito para cima, de frente, com o celular em pé.',
    'O app tira o fundo sozinho. Pode levar alguns segundos.',
    'Confira a prévia na carta e toque em <span class="ui">Usar foto</span>.',
]) + '''<p>Para trocar depois, toque em <span class="ui">Trocar foto</span>.</p>''',
    fig('s-eu', 'Eu: sua foto, a conta e os atalhos.'))))

C.append(chap(3, 'O Início', row('''
<p>É a tela que abre primeiro. De cima para baixo:</p>
''' + ul([
    '<b>Você no GP:</b> a sua posição (P1, P2…), a nota do mês, quanto falta para passar quem está na frente e quantos dias faltam para a bandeirada. Toque para ver a corrida.',
    '<b>Minha carta:</b> sua carta com o carro, a nota geral, o tier, vitórias, pódios e carros da coleção. Os botões levam às suas <b>Estatísticas</b> e aos seus <b>Troféus</b>.',
    '<b>Missões da semana:</b> se o gerente ligou, ficam dentro da sua carta. Mostram cada desafio, quanto falta e quantas fichas paga.',
    '<b>Novidades:</b> o evento do mês, o vencedor do último GP e o recorde da loja.',
    '<b>Na frente:</b> os 3 primeiros e a sua linha.',
]), fig('s-inicio2', 'Novidades e os primeiros da corrida.'))))

C.append(chap(4, 'A corrida', row('''
<p>Na aba <span class="ui">Corrida</span> fica o GP ao vivo.</p>
''' + ul([
    '<b>A pista:</b> cada piloto é um balão com foto e número, em cima do carro da sua garagem. O seu tem a marca VOCÊ. A pista tem 20 casas e cada casa vale 5 pontos de nota.',
    '<b>As placas da pista:</b> 70 é a meta, 80 é o tier Elite, 100 é o recorde.',
    '<b>Rádio da corrida:</b> as ultrapassagens pela liderança e quem chegou a 10, 15 ou 20 carros.',
    '<b>Classificação:</b> pela nota do mês. A seta verde mostra quantas posições o piloto ganhou desde ontem. Toque num nome para ver as estatísticas dele.',
    '<b>Destaques do mês:</b> quem vendeu mais carros e mais acessórios.',
]) + '''
<p>Empate na nota: vence quem vendeu mais carros.</p>
<h3>GPs anteriores</h3>
<p>No fim da Corrida, <span class="ui">GPs anteriores e recordes</span> mostra o pódio de cada mês e os recordes da loja.</p>
''', fig('s-gp1', 'A pista e o rádio da corrida.'), fig('s-gp2', 'A classificação pela nota do mês.'))))

C.append(chap(5, 'Sua carta e seus números', row('''
<h3>A carta</h3>
<p>Mostra sua foto, número, nome, a <b>nota geral</b> e os três pilares: Carros, Acessórios e F&I. A cor da carta segue o seu <b>tier</b>:</p>
''' + table(['Tier', 'Nota geral'], [['Rua', 'até 69'], ['Pista', '70 a 79'], ['Elite', '80 ou mais']]) + '''
<p>O tier acompanha a nota geral: sobe e também pode cair.</p>
<h3>Estatísticas</h3>
<p>No Início, toque em <span class="ui">Estatísticas</span>. Você vê:</p>
''' + ul([
    'o GP de agora: cada estatística numa barra até o recorde, com um risco na meta e o que falta para ela;',
    'o gráfico da sua nota mês a mês;',
    'o último GP comparado com a média da loja e quanto falta para o próximo tier;',
    'sua carreira: carros, acessórios, financiados e os melhores meses;',
    '<b>Como sai a nota</b>: a conta completa de cada mês.',
]) + tip('Quer subir na corrida? Olhe a estatística mais longe da meta. Às vezes um acessório ou um financiamento a mais vale mais nota do que parece.'),
    fig('s-stats1', 'Sua carta e os números.'), fig('s-stats2', 'O GP de agora, estatística por estatística.'))))

C.append(chap(6, 'Fichas, missões e o Box', row('''
<h3>Como ganhar fichas</h3>
''' + table(['Quando', 'Fichas*'], [
    ['Carro vendido', '+10'],
    ['Carro com acessório', '+5 a mais'],
    ['Carro financiado na loja', '+5 a mais'],
    ['Missão da semana cumprida', 'o gerente define'],
    ['Carro repetido num pacote de presente', 'metade do preço'],
], num=(1,)) + '''<p style="font-size:9pt;color:#6e6e73">*Valores padrão; o gerente pode mudar. Os da sua loja ficam em <b>Box → Como ganhar fichas</b>.</p>
''' + warn('As fichas das vendas entram quando o gerente <b>encerra o GP</b>, no começo do mês seguinte. Até lá aparecem como "a receber". As fichas das missões entram na hora. Fichas não vencem.', 'Quando as fichas caem') + '''
<h3>Missões da semana</h3>
<p>Desafios de segunda a domingo, como "vender 4 carros" ou "2 carros com acessório". Ficam dentro da sua carta, no Início. Cumpriu, as fichas caem na hora. Toda segunda tem missão nova.</p>
''', fig('s-box-fichas', 'Como ganhar fichas.')) + row('''
<h3>Abrir pacotes</h3>
''' + steps([
    'Aba <span class="ui">Box</span>. Em cima ficam o seu saldo e de onde vieram as fichas.',
    'Em <b>Meus pacotes</b> ficam os presentes: o de boas-vindas e o prêmio do GP. Toque em <span class="ui">Abrir</span>.',
    'Em <b>Pacotes</b>, escolha uma raridade e toque no preço para comprar e abrir.',
    'Cada pacote traz <b>um carro que você ainda não tem</b>, com a carta dele. Ele vai direto para a Garagem.',
]) + table(['Pacote', 'Preço'], [['Comum', '60 fichas'], ['Raro', '150 fichas'], ['Épico', '400 fichas'], ['Lendário', '800 fichas']], num=(1,)) + '''
<p>Cada raridade tem 3 carros. Quando você tem os 3, o pacote aparece como <b>Completo</b>.</p>
''', fig('s-box', 'O Box: presentes e pacotes.'))))

C.append(chap(7, 'A garagem', row('''
<p>Na aba <span class="ui">Garagem</span> ficam todos os seus carros: o hatch de largada, que todo mundo tem, e os que saíram dos pacotes.</p>
''' + steps([
    'Toque num carro para ver a carta dele.',
    'Toque em <span class="ui">Ativar</span>.',
    'O carro vai para a pista e a carta dele passa a ser a sua, no Início, na corrida e nas estatísticas.',
]) + table(['Raridade', 'Carros'], [
    ['Comum', 'Hatch Clube, Sedã Copa, Picape de Box'],
    ['Rara', 'Hatch Turismo, Cupê Grupo A, Sedã Turismo'],
    ['Épica', 'Stock 90, Preto e Ouro, Turismo Verde'],
    ['Lendária', 'GT Flecha, GT Sol, GT Marinho'],
]) + '<p>São os 12 carros do evento Temporada 90. Novos eventos trazem carros novos.</p>',
    fig('s-garagem', 'O carro na pista e a coleção.'), fig('s-garagem-modal', 'Toque num carro para ver a carta.'))))

C.append(chap(8, 'Fim do GP, prêmios e troféus', row('''
<p>O GP termina no último dia do mês. No começo do mês seguinte, o gerente <b>encerra o GP</b> e revela o pódio para a equipe, do 3º lugar ao vencedor.</p>
<h3>O que você recebe</h3>
''' + ul([
    'as fichas de todas as suas vendas do mês;',
    'um <b>pacote de prêmio</b>, que depende da sua posição. Com as regras padrão: 1º lugar, Lendário; 2º e 3º, Épico; do 4º até a metade, Raro; da metade para baixo, Comum. É preciso ter vendido pelo menos 1 carro no mês;',
    'troféus, se for o caso.',
]) + '''
<h3>Troféus</h3>
''' + table(['Troféu', 'Como ganha'], [
    ['Vencedor do GP', 'Terminar o mês em 1º na nota do mês.'],
    ['2º e 3º lugar no GP', 'Terminar no pódio.'],
    ['Recorde de carros', 'Fazer o maior mês de carros da história da loja.'],
    ['Recorde de acessórios', 'Fazer o maior mês de acessórios da história da loja.'],
    ['Melhor em…', 'Ser o melhor do mês numa estatística (carros, acessórios, F&I e outras).'],
]) + '<p>Seus troféus ficam na <b>Sala de troféus</b>: no Início, toque em <span class="ui">Troféus</span>.</p>',
    fig('s-trofeus', 'A Sala de troféus.'))))

C.append(chap(9, 'Perguntas frequentes', '<div class="faq">' + ''.join(f'<h3>{q}</h3><p>{a}</p>' for q, a in [
    ('Vendi hoje e o meu carro não andou. Por quê?', 'O carro anda quando o gerente lança a venda no app. Se demorar, fale com ele.'),
    ('Por que as fichas da venda ainda não caíram?', 'Elas entram quando o gerente encerra o GP, no começo do mês seguinte. Até lá aparecem como "a receber" no Box.'),
    ('Minha nota geral caiu. O que houve?', 'A nota geral é a média de todos os meses. Um mês mais fraco puxa a média para baixo, e o tier pode cair junto. Um mês forte puxa para cima.'),
    ('Tenho todos os carros de uma raridade. E agora?', 'O pacote dela aparece como Completo. Se um pacote de presente cair numa raridade completa, você recebe metade do preço em fichas.'),
    ('Posso ver os números de um colega?', 'Sim. Toque no nome dele na classificação para ver as estatísticas e os troféus.'),
    ('Quem decide as metas, os prêmios e as missões?', 'O gerente da sua loja. Os números de agora ficam em Eu → Como funciona o Pole.'),
    ('A foto não ficou boa. Dá para trocar?', 'Sim: Eu → Trocar foto. Use uma foto de frente, do peito para cima, com boa luz.'),
]) + '</div>'))

out = doc('Guia do vendedor', 'Como funciona a corrida, a sua nota, as fichas, os pacotes e a garagem, tela por tela.', C, [
    'Bem-vindo ao Pole', 'Primeiro acesso e sua foto', 'O Início', 'A corrida', 'Sua carta e seus números',
    'Fichas, missões e o Box', 'A garagem', 'Fim do GP, prêmios e troféus', 'Perguntas frequentes'])
(D / 'guia-do-vendedor.html').write_text(out)
