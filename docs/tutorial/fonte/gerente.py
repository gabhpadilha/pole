from build import *

C = []

C.append(chap(1, 'O Pole em um minuto', row('''
<p>O Pole transforma as vendas da loja numa corrida. <b>Cada mês é um Grande Prêmio (GP)</b>, cada vendedor é um piloto com número de corrida, e cada venda lançada faz o carro dele andar na pista.</p>
<h3>As duas notas</h3>
''' + ul([
    '<b>Nota do mês:</b> decide a corrida do GP. Quem tiver a maior nota no fim do mês vence; 2º e 3º completam o pódio.',
    '<b>Nota geral:</b> é a média das notas do mês de todos os GPs já terminados. Vai na carta do piloto e não zera na virada do mês.',
]) + '''
<p>As duas usam a mesma régua, como nota de escola: <b>bateu a meta, tirou 70. Chegou no recorde da loja, tirou 100.</b></p>
<h3>O que move a equipe</h3>
''' + ul([
    '<b>Corrida:</b> posição ao vivo, pódio e troféus no fim do mês.',
    '<b>Carta do piloto:</b> foto, número, nota geral e tier (Rua, Pista ou Elite).',
    '<b>Fichas e pacotes:</b> as vendas rendem fichas; as fichas abrem pacotes com carros colecionáveis, e cada carro troca a carta do piloto.',
]) + '''
<h3>Quem faz o quê</h3>
''' + table(['Pessoa', 'O que faz no app'], [
    ['<b>Gerente</b>', 'Cadastra a equipe, lança as vendas, define metas, pesos, fichas, prêmios e missões, e encerra o GP.'],
    ['<b>Vendedor</b>', 'Acompanha a posição, a carta e as estatísticas, cumpre missões, abre pacotes e monta a garagem.'],
]), fig('g-inicio', 'Início do gerente: a corrida da equipe e a carta de chefe de equipe.')),
    'Este guia é para o gerente da loja, que é o administrador do app. Ele explica cada tela da Gestão, as regras que você controla e a rotina do mês.'))

C.append(chap(2, 'Primeiro acesso e onde fica cada coisa', row('''
<h3>Entrar</h3>
''' + steps([
    'Abra o endereço do Pole no celular ou no computador.',
    'Digite o <b>usuário</b> e a <b>senha</b> que você recebeu e toque em <span class="ui">Entrar</span>.',
    'Para trocar a senha: aba <span class="ui">Eu</span> → <span class="ui">Trocar a minha senha</span> (mínimo de 8 caracteres).',
]) + '''
<h3>A barra de baixo</h3>
''' + table(['Aba', 'Para quê'], [
    ['<b>Início</b>', 'A corrida da equipe no mês, sua carta e as novidades.'],
    ['<b>Corrida</b>', 'A pista, a classificação completa e os GPs anteriores.'],
    ['<b>Box</b>', 'Fichas e pacotes.'],
    ['<b>Garagem</b>', 'Os carros e o carro na pista.'],
    ['<b>Eu</b>', 'Foto, senha e o atalho <b>Gestão</b>.'],
]) + '''
<p>No computador, as mesmas abas ficam numa barra lateral, e a <b>Gestão</b> fica no pé dela.</p>
''' + tip('Só você vê a Gestão. Se um vendedor tentar abrir uma tela de gestão, o app manda ele de volta para o Início.'),
    fig('g-gestao', 'A Gestão: as cinco ferramentas do gerente.'))))

C.append(chap(3, 'Montar a equipe', row('''
<p>Em <b>Gestão → Equipe</b> você cria o acesso de cada vendedor. Não existe cadastro aberto: só entra quem você cadastrar.</p>
<h3>Cadastrar um vendedor</h3>
''' + steps([
    'Toque em <span class="ui">Cadastrar vendedor</span>.',
    'Preencha o <b>Nome</b> (até 60 letras) e o <b>Número de corrida</b> (de 0 a 999; não pode repetir o de outro piloto).',
    'Confira o <b>Usuário</b>. O app sugere a partir do nome ("Ana Paula" vira <code>ana.paula</code>); dá para editar. Use letras minúsculas, números, ponto ou hífen.',
    'Toque em <span class="ui">Cadastrar e gerar senha</span>.',
    'Aparece o cartão <b>Acesso de…</b> com usuário e senha. Toque em <span class="ui">Copiar</span> e mande para o vendedor pelo WhatsApp.',
]) + warn('A senha aparece <b>uma vez só</b>. Copie antes de tocar em <span class="ui">Pronto</span>. Se o vendedor perder, gere outra.') + '''
<p>Todo vendedor novo ganha um <b>Pacote Raro de boas-vindas</b>, que aparece lacrado no Box dele.</p>
''', fig('g-equipe-form', 'O formulário de vendedor novo.')) + row('''
<h3>Editar, senha nova e desligar</h3>
<p>Toque em <span class="ui">Editar</span> ao lado do nome:</p>
''' + table(['Botão', 'O que acontece'], [
    ['<b>Salvar</b>', 'Grava o nome e o número novos. O usuário de login não muda.'],
    ['<b>Senha nova</b>', 'Gera outra senha. A antiga para de funcionar na hora e quem estava conectado sai.'],
    ['<b>Desligar</b>', 'Para quem saiu da loja: ele não entra mais e sai da classificação. O histórico fica guardado.'],
    ['<b>Religar</b>', 'Na lista <b>Desligados</b>. Ele volta a entrar e a correr.'],
]) + tip('O número de um vendedor desligado continua reservado. Para usar o número de novo, religue a conta ou escolha outro.'),
    fig('g-equipe', 'A equipe: número, nome e usuário de cada piloto.'))))

C.append(chap(4, 'Regras da nota', row('''
<p>Em <b>Gestão → Regras da nota</b> você decide como a nota é calculada. A nota olha para <b>seis estatísticas</b>; cada uma tem uma meta, um recorde e um peso.</p>
''' + table(['Sigla', 'O que mede'], [
    ['<b>VOL</b>', 'Carros vendidos no mês'],
    ['<b>ACE</b>', 'R$ em acessórios no mês'],
    ['<b>FIN</b>', '% dos carros vendidos com financiamento pela loja (F&I)'],
    ['<b>PEN</b>', '% dos carros que saíram com acessório'],
    ['<b>APC</b>', 'R$ de acessório por carro'],
    ['<b>CON</b>', 'Meses com a meta de carros batida, dos últimos 6'],
]) + '''
<h3>Como cada estatística vira nota</h3>
''' + ul([
    'Vendeu zero: nota <b>0</b>.',
    'Do zero até a <b>meta</b>: a nota sobe em linha reta até <b>70</b>.',
    'Da meta até o <b>recorde</b>: sobe de 70 até <b>100</b>.',
    'Passou do recorde: fica em <b>100</b>.',
]) + '''
<p>A <b>nota do mês</b> é a média das seis, cada uma com o seu peso. Ela tem uma casa decimal.</p>
''', fig('g-regras1', 'Meta, recorde e peso de cada estatística.'))
+ '''<h3>Os valores que vêm prontos</h3>''' + table(['Estatística', 'Meta (vale 70)', 'Recorde (vale 100)', 'Peso'], [
    ['VOL · carros', '12 carros', 'o maior mês de um piloto na loja (sem histórico: 24)', '65%'],
    ['ACE · acessórios', 'R$ 10.000', 'o maior mês em acessórios na loja (sem histórico: R$ 20.000)', '10%'],
    ['FIN · financiados', '50%', '80%', '15%'],
    ['PEN · com acessório', '50%', '90%', '5%'],
    ['APC · R$ por carro', 'R$ 800', 'R$ 1.500', '5%'],
    ['CON · constância', '4 meses', '6 meses', '0%'],
], num=(3,)) + '''
<p>Na carta, as estatísticas viram três pilares: <b>Carros</b> (VOL), <b>Acessórios</b> (ACE + PEN + APC) e <b>F&I</b> (FIN).</p>
''' + row('''
<h3>Um exemplo de conta</h3>
<p>Com os valores prontos, um vendedor fechou o mês com 10 carros, R$ 8.000 em acessórios, 6 carros financiados (60%) e 4 carros com acessório (40%):</p>
''' + table(['Estatística', 'Fez', 'Nota', 'Peso', 'Conta'], [
    ['VOL', '10 carros', '58,3', '65%', '37,9'],
    ['ACE', 'R$ 8.000', '56,0', '10%', '5,6'],
    ['FIN', '60%', '80,0', '15%', '12,0'],
    ['PEN', '40%', '56,0', '5%', '2,8'],
    ['APC', 'R$ 800', '70,0', '5%', '3,5'],
    ['<b>Nota do mês</b>', '', '', '', '<b>61,8</b>'],
], num=(2, 3, 4)) + '''
<h3>Mudar as regras</h3>
''' + steps([
    'Ajuste a meta, o recorde e o peso de cada estatística.',
    'Confira o cartão <b>Como fica a nota</b>: os pesos precisam somar <b>100%</b>.',
    'Toque em <span class="ui">Salvar regras</span>.',
]), fig('g-regras-nota', 'Os pesos precisam somar 100%.')) + warn(ul([
    'A regra nova vale para o <b>GP de agora</b>, inclusive as vendas já lançadas no mês, e para os próximos. GP encerrado continua com a regra do mês dele.',
    'O recorde precisa ser maior que a meta, senão o app não salva.',
    'O CON não entra na nota do mês da corrida. Se der peso a ele, a nota do mês de todos fica mais baixa. Recomendado: deixar 0%.',
    'As metas são da loja inteira, iguais para todos. Não existe meta individual por vendedor.',
], ''), 'Bom saber') + tip('O botão <span class="ui">Voltar às regras padrão</span> grava de novo os valores prontos, com o recorde da loja de hoje.')))

C.append(chap(5, 'Fichas das vendas e prêmios do GP', row('''
<p>Ainda em <b>Regras da nota</b>, mais abaixo, ficam a moeda do jogo e os prêmios do pódio.</p>
<h3>Fichas das vendas</h3>
<p>Quanto cada venda rende para o vendedor gastar no Box. Cada valor vai de 0 a 50.</p>
''' + table(['Campo', 'Padrão'], [
    ['Carro vendido (por carro)', '10 fichas'],
    ['Com acessório (a mais por carro)', '+5 fichas'],
    ['Financiado na loja (F&I) (a mais por carro)', '+5 fichas'],
], num=(1,)) + '''
<p>Assim, um carro com acessório e financiado rende 20 fichas. Toque em <span class="ui">Salvar fichas</span>.</p>
''' + warn('As fichas das vendas <b>só entram no saldo quando você encerra o GP</b>. Durante o mês, o vendedor vê "a receber". Isso dá tempo de conferir as vendas antes de pagar.'),
    fig('g-fichas', 'Fichas por venda.'))
+ row('''
<h3>Prêmios do GP</h3>
<p>O pacote que cada faixa da classificação ganha quando você encerra o GP. Cada faixa pode receber um pacote Comum, Raro, Épico, Lendário ou <b>Nada</b>.</p>
''' + table(['Faixa', 'Padrão'], [
    ['1º lugar', 'Pacote Lendário'],
    ['2º e 3º', 'Pacote Épico'],
    ['Do 4º até a metade', 'Pacote Raro'],
    ['Da metade para baixo', 'Pacote Comum'],
]) + '''
<p>O campo <b>Mínimo para ganhar</b> (de 0 a 20 carros, padrão 1) evita premiar quem não vendeu. A tela mostra como fica o prêmio com o tamanho da sua equipe. Toque em <span class="ui">Salvar prêmios</span>.</p>
''' + table(['Pacote', 'Preço no Box'], [
    ['Comum', '60 fichas'], ['Raro', '150 fichas'], ['Épico', '400 fichas'], ['Lendário', '800 fichas'],
], num=(1,)) + tip('Cada pacote traz um carro que o piloto ainda não tem. Se ele já tiver todos daquela raridade, recebe metade do preço em fichas.') + warn('Prêmios e fichas mudados agora valem do GP deste mês em diante. O GP do mês passado, mesmo que ainda não encerrado, paga com a regra do mês dele.'),
    fig('g-premios', 'O pacote de cada faixa.'))))

C.append(chap(6, 'Missões da semana', row('''
<p>As missões são desafios curtos, de segunda a domingo, que pagam fichas <b>na hora</b> em que o vendedor cumpre. Elas vêm <b>desligadas</b>; você decide se liga.</p>
''' + steps([
    'Em <b>Regras da nota → Missões da semana</b>, ligue o interruptor.',
    'Marque os desafios que quer usar. Ao marcar, o app sugere uma meta e as fichas.',
    'Ajuste a <b>Meta na semana</b> e as <b>Fichas que paga</b> (de 1 a 200).',
    'Toque em <span class="ui">Salvar missões</span>.',
]) + table(['Desafio', 'Sugestão'], [
    ['Carros vendidos', '4 carros · 20 fichas'],
    ['Carros com acessório', '2 carros · 20 fichas'],
    ['Carros financiados na loja', '2 carros · 20 fichas'],
    ['R$ em acessórios', 'R$ 3.000 · 20 fichas'],
]) + ul([
    'A meta é a mesma para toda a equipe.',
    'A missão da semana nasce quando o vendedor abre o app pela primeira vez na semana. Mudanças valem para as missões que ainda não saíram.',
    'Contam as vendas com data dentro da semana.',
]) + warn('Se salvar com o interruptor desligado, a lista de desafios é apagada. Ao ligar de novo, marque os desafios outra vez.'),
    fig('g-missoes', 'Ligar, escolher e ajustar as missões.'))))

C.append(chap(7, 'Lançar as vendas', '''
<p>Há dois jeitos de lançar: <b>Nova venda</b>, uma por vez e completa, ou <b>Importar planilha</b>, em lote. Cada venda entra no GP do mês da data dela.</p>''' + row('''
<h3>Nova venda</h3>
<p>Cada envio é <b>um carro vendido</b>. Lance assim que a venda fechar: o carro do vendedor anda na pista na hora.</p>
''' + steps([
    '<b>A venda:</b> escolha o <b>Vendedor</b>, confira a <b>Data da venda</b> (vem com hoje), o <b>Tipo</b> (0km ou Seminovo) e escreva o <b>Carro</b> (modelo e versão).',
    '<b>Estoque:</b> a data em que o carro entrou no estoque. Mais de 90 dias aparece como carro encalhado.',
    '<b>Acessórios e F&I:</b> o valor em R$ dos acessórios e se o carro foi <b>Financiado pela loja</b>. Se sim, o retorno do banco (pode completar depois).',
    '<b>Troca:</b> se entrou usado, o modelo, a avaliação e o valor pago.',
    'Toque em <span class="ui">Lançar venda</span>. Aparece o resumo e o botão <span class="ui">Lançar outra venda</span>.',
]), fig('g-venda1', 'Vendedor, data, tipo e carro.'), fig('g-venda2', 'Estoque, acessórios, F&I e troca.')) + '''
<p>A data pode ser de hoje para trás, no mês atual, ou no mês passado enquanto você ainda não encerrou aquele GP.</p>
''' + warn('O app ainda <b>não tem como editar ou apagar uma venda</b> já lançada. Confira vendedor, data e valores antes de tocar em Lançar venda.') + tip('Estoque parado e troca ficam guardados na venda e aparecem como aviso, mas ainda não mudam nota nem fichas. O retorno do F&I aparece nas estatísticas, mas não entra na nota.')
+ row('''
<h3>Importar planilha</h3>
''' + steps([
    'Exporte as vendas do mês no sistema da loja como arquivo <b>CSV</b>.',
    'Em <b>Gestão → Importar planilha</b>, toque em <span class="ui">Escolher planilha</span>.',
    'Confira a prévia <b>Confira antes de lançar</b>: quantos carros e quanto em acessórios entra para cada vendedor, e as linhas que ficaram de fora.',
    'Toque em <span class="ui">Lançar N vendas</span>.',
]) + '''<p>O arquivo tem uma venda por linha, com 4 colunas nesta ordem:</p>''' + table(['data', 'vendedor', 'tipo', 'valor'], [
    ['03/12/2026', 'Ana Paula', 'Veículo', ''],
    ['03/12/2026', 'Ana Paula', 'Acessório', '1.250,00'],
    ['05/12/2026', 'Marcos Ramos', 'Veículo', ''],
]) + ul([
    '<b>Data</b> em <code>dd/mm/aaaa</code> com dois dígitos (03/12/2026) ou <code>aaaa-mm-dd</code>.',
    '<b>Vendedor</b> com o nome igual ao cadastrado (maiúsculas e acentos não importam).',
    '<b>Tipo</b> Veículo (ou Carro) para cada carro, e Acessório para valor em acessórios.',
    '<b>Valor</b> só nas linhas de Acessório, com vírgula nos centavos (1.250,00).',
    'Separador <code>;</code> ou <code>,</code>. Até 2.000 linhas por arquivo.',
]), fig('g-imp-previa', 'A prévia antes de lançar.')) + warn(ul([
    'Se uma linha válida for recusada (data futura ou de GP encerrado), <b>nada</b> é lançado. Corrija e importe de novo.',
    'Importar o mesmo arquivo duas vezes <b>duplica</b> as vendas.',
    'A planilha não diz se um carro foi financiado ou saiu com acessório. Por isso ela não alimenta FIN e PEN, nem as fichas extras e as missões de acessório e financiamento. Para isso, use Nova venda.',
], ''))))

C.append(chap(8, 'Acompanhar a corrida', row('''
<h3>Início</h3>
<p>O card <b>Sua equipe no GP</b> mostra os carros da loja contra a meta da loja (meta de carros × número de pilotos), as fichas a receber e os bônus que você ganha no fim do GP.</p>
<h3>Corrida</h3>
''' + ul([
    '<b>A pista:</b> cada piloto é um balão com foto e número. A pista tem 20 casas e cada casa vale 5 pontos de nota. As placas 70, 80 e 100 marcam a meta, o tier Elite e o recorde.',
    '<b>Rádio da corrida:</b> ultrapassagens pela liderança e quem chegou a 10, 15 ou 20 carros.',
    '<b>Classificação:</b> pela nota do mês. A seta verde mostra quantas posições o piloto ganhou desde ontem.',
    '<b>Destaques do mês:</b> mais carros e mais acessórios.',
]) + '''
<p>Empate na nota: vence quem vendeu mais carros. Se ainda empatar, vale o menor número de corrida.</p>
''', fig('g-chefe1', 'Estatísticas da equipe (toque em Estatísticas no Início).'))
+ row('''
<h3>Estatísticas de cada vendedor</h3>
<p>Toque no nome de um piloto na classificação. Você vê a carta, a nota geral, vitórias e pódios, e o GP de agora: cada estatística com uma barra até o recorde, um risco na meta e o que falta. Embaixo ficam o gráfico da nota GP a GP, a comparação com a média da loja, a carreira e o <b>demonstrativo do cálculo</b> da nota.</p>
''' + tip('Use as estatísticas na conversa individual com o vendedor: elas mostram exatamente onde ele perde nota (por exemplo, poucos carros financiados).') + '''
<h3>GPs anteriores</h3>
<p>Em <b>Corrida → GPs anteriores e recordes</b> ficam o pódio de cada mês, o pôster do vencedor para compartilhar e os recordes da loja.</p>
''', fig('g-chefe2', 'A nota da equipe GP a GP.'))))

C.append(chap(9, 'Encerrar o GP', row('''
<p>O GP começa sozinho no dia 1º e termina no último dia do mês. O <b>encerramento</b> é com você: é ele que fecha o mês, paga as fichas e entrega os prêmios.</p>
''' + steps([
    'No começo do mês, confira se todas as vendas do mês anterior foram lançadas. Faltou alguma? Lance em Nova venda com a data do mês que passou.',
    'Abra <b>Gestão → Encerrar o GP</b>. O cartão do mês aparece como <b>Esperando você</b>.',
    'Toque em <span class="ui">Encerrar o GP de…</span> e confirme em <span class="ui">Encerrar e revelar o pódio</span>.',
    'A revelação abre em tela cheia. Toque em <span class="ui">Revelar P3</span>, <span class="ui">Revelar P2</span> e <span class="ui">Revelar o vencedor</span>, e depois veja a classificação completa.',
]) + '''
<h3>O que acontece ao encerrar</h3>
''' + ul([
    'Nenhuma venda com data daquele mês entra, muda ou sai.',
    'As fichas das vendas do mês entram no saldo de cada vendedor.',
    'Cada piloto que vendeu o mínimo recebe o pacote da sua faixa, como <b>Prêmio do GP</b> no Box.',
    'Você recebe os bônus de chefe de equipe.',
    'O pódio aparece para todo mundo.',
]), fig('g-encerrar', 'O GP esperando o encerramento.'))
+ '<div class="row two"><div>' + tip('Faça a revelação na reunião da equipe, com a tela no telão ou na TV. Depois, <span class="ui">Ver a revelação de novo</span> repete a cerimônia quantas vezes quiser.', 'Momento da reunião') + warn('Encerrar não tem volta. Só o GP mais recente aparece para encerrar; por isso, encerre todo mês, sem deixar acumular.') + '</div>' + fig('g-rev0', 'A revelação começa pelo P3.') + fig('g-rev2', 'O vencedor, com a carta.') + '</div>'))

C.append(chap(10, 'O chefe de equipe', row('''
<p>O gerente que não corre é o <b>chefe de equipe</b>. Você não entra na classificação, mas tem carta, Box e Garagem como os pilotos. A nota da sua carta é a <b>média da equipe</b>.</p>
<h3>Como o chefe ganha fichas</h3>
''' + table(['Quando', 'Fichas'], [
    ['Cada carro que a loja vende', '+2'],
    ['Cada vendedor que bateu a meta de carros no GP', '+20'],
    ['A loja somou a meta de todos', '+100'],
    ['Recorde da loja quebrado no GP', '+100'],
], num=(1,)) + '''
<p>Todas entram quando você encerra o GP. O chefe não tem missões. Os valores são fixos.</p>
<p>Com as fichas, abra pacotes no Box e escolha o carro da sua carta na Garagem, como qualquer piloto.</p>
''', fig('g-inicio', 'A carta do chefe de equipe no Início.'))))

C.append(chap(11, 'A rotina do mês', '''
<p>O Pole roda sozinho. Ao gerente cabe lançar as vendas e fechar o mês.</p>''' + table(['Quando', 'O que fazer', 'Onde'], [
    ['<b>Uma vez</b>', 'Cadastrar a equipe e mandar o acesso de cada um. Revisar metas, pesos, fichas, prêmios e missões.', 'Equipe · Regras'],
    ['<b>A cada venda</b>', 'Lançar a venda completa, com acessórios e F&I.', 'Nova venda'],
    ['<b>Ou 1 vez por semana</b>', 'Importar a planilha do sistema da loja (e lançar à parte o que a planilha não mostra).', 'Importar planilha'],
    ['<b>Toda segunda</b>', 'Comentar as missões da semana e quem subiu na corrida.', 'Início · Corrida'],
    ['<b>Durante o mês</b>', 'Olhar as estatísticas de quem está longe da meta.', 'Estatísticas'],
    ['<b>Dia 1º a 5</b>', 'Conferir as vendas do mês que passou e encerrar o GP na reunião.', 'Encerrar o GP'],
    ['<b>Quando alguém sai</b>', 'Desligar o acesso.', 'Equipe'],
]) + '''<h3>Lista de conferência antes de encerrar</h3>''' + ul([
    'Todas as vendas do mês estão lançadas, com a data certa.',
    'Os carros financiados e com acessório foram marcados.',
    'Ninguém que saiu da loja continua ativo.',
    'Os prêmios do GP estão do jeito que você quer (a regra do mês encerrado é a que vale).',
], 'check')))

C.append(chap(12, 'Perguntas frequentes', '<div class="faq">' + ''.join(f'<h3>{q}</h3><p>{a}</p>' for q, a in [
    ('Um vendedor esqueceu a senha. E agora?', 'Gestão → Equipe → Editar → <span class="ui">Senha nova</span>. A senha antiga para de funcionar e a nova aparece uma vez para você copiar.'),
    ('Lancei uma venda errada. Como corrijo?', 'O app ainda não edita nem apaga venda. Fale com o responsável pelo app antes de encerrar o GP, enquanto o mês ainda está aberto.'),
    ('Posso lançar venda do mês passado?', 'Sim, com a data do mês passado, enquanto você não encerrar aquele GP. Depois de encerrado, ou de dois meses atrás, a venda é recusada.'),
    ('Por que o vendedor não vê as fichas das vendas de hoje?', 'As fichas das vendas entram quando o GP é encerrado. Até lá ele vê "a receber". Só as fichas das missões entram na hora.'),
    ('Mudei a meta no meio do mês. O que muda?', 'O GP de agora inteiro passa a usar a regra nova, inclusive as vendas já lançadas. Os GPs encerrados mantêm a regra deles.'),
    ('Dá para ter metas diferentes por vendedor?', 'Não. Metas, recordes, pesos e missões são iguais para a equipe toda.'),
    ('Por que uma linha da planilha ficou de fora?', 'O nome do vendedor precisa ser igual ao cadastrado e o tipo precisa ser Veículo ou Acessório. A tela diz o número da linha e o motivo. As outras linhas entram normalmente.'),
    ('Qual a diferença entre Nova venda e planilha?', 'Nova venda lança tudo de um carro: acessórios, F&I, estoque e troca. A planilha é mais rápida, mas só conta carros e R$ em acessórios.'),
    ('Mudei os prêmios, mas o GP que encerrei pagou os antigos. Por quê?', 'O encerramento usa a regra do mês que está sendo encerrado. A mudança vale a partir do GP do mês em que você salvou.'),
    ('O tier do vendedor pode cair?', 'Sim. O tier segue a nota geral: Rua até 69, Pista de 70 a 79, Elite de 80 em diante.'),
    ('O que acontece com quem eu desligo?', 'Ele não entra mais e sai da corrida, mas o histórico, os troféus e a coleção ficam. Religar devolve tudo.'),
    ('Como funciona o desempate?', 'Pela nota do mês com uma casa decimal. Se empatar, vence quem vendeu mais carros. Se ainda empatar, o menor número de corrida.'),
]) + '</div>'))

out = doc('Guia do gerente', 'Tudo o que o gerente faz no Pole: equipe, vendas, regras da nota, prêmios, missões e o encerramento do GP.', C, [
    'O Pole em um minuto', 'Primeiro acesso e onde fica cada coisa', 'Montar a equipe', 'Regras da nota', 'Fichas das vendas e prêmios do GP',
    'Missões da semana', 'Lançar as vendas', 'Acompanhar a corrida', 'Encerrar o GP', 'O chefe de equipe', 'A rotina do mês', 'Perguntas frequentes'])
(D / 'guia-do-gerente.html').write_text(out)
