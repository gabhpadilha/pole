const { tbl, list, prog } = require('./lib.js');

const sc = [
  { cover: ['Guia do vendedor', 'Como funciona a corrida de vendas da loja, tela por tela.'], hold: 5000 },

  { cover: ['1. Bem-vindo ao Pole', 'A ideia e as regras do jogo.'], hold: 3000 },
  { url: '/', chap: 'Bem-vindo', title: 'Você é um piloto', text: 'No Pole, as vendas da loja viram uma corrida. Cada mês é um <b>Grande Prêmio (GP)</b>, e você é um piloto com número de corrida. Cada venda lançada faz o seu carro andar na pista.' },
  { chap: 'Bem-vindo', title: 'Como se ganha', card: list('Três coisas para acompanhar', ['<b>Nota do mês</b>: decide a corrida. A maior nota no fim do mês vence o GP; 2º e 3º sobem no pódio.', '<b>Nota geral</b>: a média das suas notas de todos os meses. Vai na sua carta e não zera na virada do mês.', '<b>Fichas</b>: vendas e missões rendem fichas. Com elas você abre pacotes de carros.']), text: 'A nota do mês é a disputa do mês. A nota geral é a sua fama.' },
  { chap: 'Bem-vindo', title: 'A régua da nota', card: tbl('Igual nota de escola', ['Você fez…', 'Nota'], [['Zero', '0'], ['Metade da meta', '35'], ['A meta', '70'], ['O recorde da loja', '100']], [1]), text: '<b>Bateu a meta, tirou 70.</b> Chegou no recorde da loja, tirou 100. Entre um e outro, a nota sobe aos poucos.' },
  { chap: 'Bem-vindo', title: 'O que conta na nota', card: tbl('Os três pilares', ['Pilar', 'O que conta'], [['Carros', 'Quantos carros você vendeu no mês. É o que mais pesa.'], ['Acessórios', 'Quanto vendeu em acessórios, quantos carros saíram com acessório e o valor por carro.'], ['F&I', 'Quantos dos seus carros foram financiados pela loja.']]), text: 'As metas e os pesos são do gerente da sua loja. Os números de agora ficam em <b>Eu → Como funciona o Pole</b>.' },

  { cover: ['2. Primeiro acesso e sua foto', ''], hold: 3000 },
  { url: '/entrar', chap: 'Primeiro acesso', title: 'Entrar', text: 'O gerente manda pelo WhatsApp o seu <b>usuário</b> e a sua <b>senha</b>. Abra o endereço do Pole no celular, digite os dois e toque em <b>Entrar</b>.', tip: 'Esqueceu a senha? Peça uma nova ao gerente.' },
  { url: '/eu', chap: 'Primeiro acesso', title: 'Troque a senha', text: 'Na aba <b>Eu</b>, toque em <b>Trocar a minha senha</b>. Use pelo menos 8 caracteres.' },
  { chap: 'Sua foto', title: 'Ponha a sua foto na carta', text: 'Toque em <b>Colocar foto</b>. Escolha uma foto <b>do peito para cima, de frente</b>, com o celular em pé e boa luz.', do: (h) => h.tap((f) => f.getByRole('button', { name: /Colocar foto/ })) },
  { chap: 'Sua foto', title: 'O app tira o fundo', text: 'O fundo sai sozinho, em alguns segundos. Confira a prévia na carta e toque em <b>Usar foto</b>. Para mudar depois, <b>Trocar foto</b>.' },

  { cover: ['3. O Início', 'A tela que abre primeiro.'], hold: 3000 },
  { url: '/', chap: 'Início', title: 'Você no GP', text: 'Sua posição (P1, P2…), a nota do mês, <b>quanto falta para passar</b> quem está na frente e quantos dias faltam para a bandeirada. Toque para ver a corrida.' },
  { chap: 'Início', title: 'Minha carta', text: 'Sua carta com o carro, a <b>nota geral</b>, o tier, vitórias, pódios e carros da coleção. Os botões levam às suas <b>Estatísticas</b> e aos seus <b>Troféus</b>.', do: (h) => h.scroll(330, 1600) },
  { chap: 'Início', title: 'Missões da semana', text: 'Se o gerente ligou, as missões ficam dentro da sua carta: cada desafio, quanto falta e quantas fichas paga.', do: (h) => h.scroll(640, 1400) },
  { chap: 'Início', title: 'Novidades e Na frente', text: 'O evento do mês, o vencedor do último GP e o recorde da loja. Embaixo, os 3 primeiros e a sua linha.', do: async (h) => { await h.to('Temporada', 1600, 60); await h.wait(2500); await h.to('Na frente', 1600, 60); } },

  { cover: ['4. A corrida', 'O GP ao vivo.'], hold: 3000 },
  { url: '/gp', chap: 'Corrida', title: 'A pista', text: 'Cada piloto é um balão com foto e número, em cima do carro da garagem dele. O seu tem a marca <b>VOCÊ</b>. A pista tem <b>20 casas</b>; cada casa vale <b>5 pontos de nota</b>.' },
  { chap: 'Corrida', title: 'As placas', text: '<b>70</b> é a meta. <b>80</b> é o tier Elite. <b>100</b> é o recorde da loja.', do: (h) => h.scroll(260, 1600) },
  { chap: 'Corrida', title: 'O rádio da corrida', text: 'Avisa as ultrapassagens pela liderança e quem chegou a 10, 15 ou 20 carros.', do: (h) => h.scroll(700, 1600) },
  { chap: 'Corrida', title: 'A classificação', text: 'Pela nota do mês. A <b>seta verde</b> mostra quantas posições o piloto ganhou desde ontem. Toque num nome para ver as estatísticas dele.', do: (h) => h.to('Classificação', 1600, 60) },
  { chap: 'Corrida', title: 'Destaques e desempate', text: 'Quem vendeu mais carros e mais acessórios no mês. Empate na nota: vence quem vendeu <b>mais carros</b>.', do: (h) => h.to('Destaques do mês', 1600, 200) },

  { cover: ['5. Sua carta e seus números', ''], hold: 3000 },
  { url: '/vendedores/ana', chap: 'Sua carta', title: 'A carta', text: 'Sua foto, número, nome, a nota geral e os três pilares: <b>Carros</b>, <b>Acessórios</b> e <b>F&I</b>. A cor da carta segue o seu tier.' },
  { chap: 'Sua carta', title: 'Os tiers', card: tbl('Tier pela nota geral', ['Tier', 'Nota geral'], [['Rua', 'até 69'], ['Pista', '70 a 79'], ['Elite', '80 ou mais']], [1]), text: 'O tier acompanha a nota geral: <b>sobe e também pode cair</b>.' },
  { url: '/vendedores/ana', chap: 'Seus números', title: 'O GP de agora', text: 'Cada estatística numa barra até o recorde, com um risco na meta e <b>o que falta</b> para ela.', do: (h) => h.to('GP de Dezembro', 1800, 60) },
  { chap: 'Seus números', title: 'Mês a mês', text: 'O gráfico da sua nota mês a mês, o último GP comparado com a média da loja e quanto falta para o próximo tier.', do: async (h) => { await h.to('Nota do mês, GP a GP', 1600, 60); await h.wait(2500); await h.to('Tier máximo', 1600, 60); } },
  { chap: 'Seus números', title: 'Carreira e a conta', text: 'Sua carreira: carros, acessórios, financiados e os melhores meses. <b>Como sai a nota</b> mostra a conta completa de cada mês.', do: async (h) => { await h.to('Carreira', 1600, 60); await h.wait(2000); await h.tap((f) => f.getByRole('button', { name: /Como sai a nota/ })); } },
  { chap: 'Seus números', title: 'Dica para subir', text: 'Olhe a estatística <b>mais longe da meta</b>. Às vezes um acessório ou um financiamento a mais vale mais nota do que parece.' },

  { cover: ['6. Fichas, missões e o Box', ''], hold: 3000 },
  { url: '/box', chap: 'Fichas', title: 'Como ganhar fichas', text: 'Em <b>Box → Como ganhar fichas</b> ficam os valores da sua loja.', do: (h) => h.tap((f) => f.getByRole('button', { name: 'Como ganhar fichas' })) },
  { chap: 'Fichas', title: 'Os valores padrão', card: tbl('Fichas', ['Quando', 'Fichas'], [['Carro vendido', '+10'], ['Com acessório', '+5 a mais'], ['Financiado na loja', '+5 a mais'], ['Missão cumprida', 'o gerente define'], ['Carro repetido num presente', 'metade do preço']], [1]), text: 'Um carro com acessório e financiado rende <b>20 fichas</b>. O gerente pode mudar os valores.' },
  { chap: 'Fichas', title: 'Quando as fichas caem', text: 'As fichas das vendas entram quando o gerente <b>encerra o GP</b>, no começo do mês seguinte. Até lá aparecem como <b>"a receber"</b>. As das missões entram <b>na hora</b>.', tip: 'Fichas não vencem.' },
  { chap: 'Missões', title: 'Missões da semana', text: 'Desafios de segunda a domingo, como "vender 4 carros" ou "2 carros com acessório". Cumpriu, as fichas caem na hora. <b>Toda segunda tem missão nova.</b>' },
  { url: '/box', chap: 'Box', title: 'Meus pacotes', text: 'Em cima, o seu saldo e de onde vieram as fichas. Em <b>Meus pacotes</b> ficam os presentes: o de boas-vindas e o prêmio do GP. Toque em <b>Abrir</b>.' },
  { chap: 'Box', title: 'Comprar pacotes', text: 'Em <b>Pacotes</b>, escolha uma raridade e toque no preço para comprar e abrir.', do: (h) => h.to('Pacotes', 1600, 40) },
  { chap: 'Box', title: 'O que vem no pacote', card: tbl('Preço', ['Pacote', 'Fichas'], [['Comum', '60'], ['Raro', '150'], ['Épico', '400'], ['Lendário', '800']], [1]), text: 'Cada pacote traz um carro que você <b>ainda não tem</b>, com a carta dele. Cada raridade tem 3 carros; com os 3, o pacote aparece como <b>Completo</b>.' },

  { cover: ['7. A garagem', ''], hold: 3000 },
  { url: '/garagem', chap: 'Garagem', title: 'Seus carros', text: 'O <b>hatch de largada</b>, que todo mundo tem, e os que saíram dos pacotes. O carro <b>Na pista</b> é o que aparece na corrida.' },
  { chap: 'Garagem', title: 'Ativar um carro', text: 'Toque num carro para ver a carta dele e toque em <b>Ativar</b>. Ele vai para a pista e a carta dele passa a ser a sua.', do: (h) => h.tap((f) => f.getByText('Hatch de largada').last()) },
  { chap: 'Garagem', title: 'A coleção', card: tbl('Temporada 90', ['Raridade', 'Carros'], [['Comum', 'Hatch Clube, Sedã Copa, Picape de Box'], ['Rara', 'Hatch Turismo, Cupê Grupo A, Sedã Turismo'], ['Épica', 'Stock 90, Preto e Ouro, Turismo Verde'], ['Lendária', 'GT Flecha, GT Sol, GT Marinho']]), text: 'São os 12 carros do evento Temporada 90. Novos eventos trazem carros novos.' },

  { cover: ['8. Fim do GP', 'Prêmios e troféus.'], hold: 3000 },
  { chap: 'Fim do GP', title: 'A revelação do pódio', text: 'O GP termina no último dia do mês. No começo do mês seguinte, o gerente encerra o GP e revela o pódio para a equipe, do 3º lugar ao vencedor.', card: list('Você recebe', ['As <b>fichas</b> de todas as suas vendas do mês.', 'Um <b>pacote de prêmio</b> pela sua posição.', '<b>Troféus</b>, se for o caso.']) },
  { chap: 'Fim do GP', title: 'O prêmio da posição', card: tbl('Prêmios padrão', ['Posição', 'Pacote'], [['1º lugar', 'Lendário'], ['2º e 3º', 'Épico'], ['Do 4º até a metade', 'Raro'], ['Da metade para baixo', 'Comum']]), text: 'É preciso ter vendido <b>pelo menos 1 carro</b> no mês. O gerente pode mudar os prêmios.' },
  { url: '/vendedores/ana/trofeus', chap: 'Troféus', title: 'A Sala de troféus', text: 'No Início, toque em <b>Troféus</b>. Ficam ali todos os que você ganhou, mês a mês.' },
  { chap: 'Troféus', title: 'Como ganhar troféus', card: tbl('Troféus', ['Troféu', 'Como ganha'], [['Vencedor do GP', '1º na nota do mês'], ['2º e 3º lugar', 'Terminar no pódio'], ['Recorde de carros', 'O maior mês de carros da loja'], ['Recorde de acessórios', 'O maior mês de acessórios da loja'], ['Melhor em…', 'O melhor do mês numa estatística']]), text: 'Até quem não sobe no pódio pode ganhar troféu sendo o melhor numa estatística.' },
  { chap: 'Troféus', title: 'A galeria', text: 'Filtre por tipo de troféu e veja os de cada GP.', do: (h) => h.to('Galeria', 1800, 60) },

  { cover: ['9. Perguntas frequentes', ''], hold: 2500 },
  { chap: 'Perguntas frequentes', title: 'Vendas e fichas', card: list('Perguntas', ['<b>Vendi e meu carro não andou?</b> Ele anda quando o gerente lança a venda. Se demorar, fale com ele.', '<b>As fichas da venda não caíram?</b> Entram quando o GP é encerrado. Até lá, "a receber".', '<b>Minha nota geral caiu?</b> É a média de todos os meses: um mês fraco puxa para baixo, um forte puxa para cima.']), text: 'As dúvidas mais comuns.' },
  { chap: 'Perguntas frequentes', title: 'Coleção e colegas', card: list('Perguntas', ['<b>Tenho todos os carros de uma raridade?</b> O pacote fica Completo. Presente repetido vira metade do preço em fichas.', '<b>Posso ver os números de um colega?</b> Sim: toque no nome dele na classificação.', '<b>Quem decide metas e prêmios?</b> O gerente da sua loja.']), text: 'Mais dúvidas: <b>Eu → Como funciona o Pole</b> ou o Guia do vendedor em PDF.' },
  { cover: ['Boa corrida!', 'Dúvidas? Veja o Guia do vendedor em PDF ou fale com o gerente.'], hold: 5000, keep: true },
];
module.exports = { cookie: 'ana', scenes: prog(sc) };
