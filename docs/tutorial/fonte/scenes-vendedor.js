const sc = [
  { cover: ['Guia do vendedor', 'Como funciona a corrida de vendas da loja.'], hold: 4000 },
  { url: '/', chap: 'Bem-vindo', title: 'Você é um piloto', text: 'Cada mês é um GP. Cada venda faz o seu carro andar. A maior <b>nota do mês</b> vence.', hold: 6500 },
  { chap: 'Bem-vindo', title: 'Bateu a meta, tirou 70', text: 'Recorde da loja vale 100. Conta carros, acessórios e financiamentos pela loja. A <b>nota geral</b>, a média dos meses, vai na sua carta.', do: (h) => h.scroll(420), hold: 7000 },
  { url: '/gp', chap: 'A corrida', title: 'A pista ao vivo', text: 'Seu balão tem a sua foto e o seu número. As placas 70, 80 e 100 marcam a meta, o tier Elite e o recorde.', hold: 6500 },
  { chap: 'A corrida', title: 'A classificação', text: 'Pela nota do mês. A seta verde mostra quem subiu desde ontem. Empate: vence quem vendeu mais carros.', do: (h) => h.scroll(990, 2200), hold: 6000 },
  { url: '/vendedores/ana', chap: 'Seus números', title: 'Sua carta e seus números', text: 'Tier <b>Rua</b> até 69, <b>Pista</b> de 70, <b>Elite</b> de 80. Veja o que falta em cada estatística para a meta.', do: (h) => h.scroll(930, 2000), hold: 7000 },
  { url: '/box', chap: 'Fichas e Box', title: 'Venda rende fichas', text: 'Carro <b>+10</b>, com acessório <b>+5</b>, financiado <b>+5</b>. Entram quando o gerente encerra o GP. Missões pagam na hora.', do: async (h) => { await h.tap((f) => f.getByRole('button', { name: 'Como ganhar fichas' })); }, hold: 6500 },
  { chap: 'Fichas e Box', title: 'Abra pacotes', text: 'Cada pacote traz um carro que você ainda não tem, com a carta dele. Comum 60, Raro 150, Épico 400, Lendário 800.', do: async (h) => { await h.frame().keyboard?.press?.('Escape'); await h.go('/box'); await h.scroll(420, 1500); }, hold: 6500 },
  { url: '/garagem', chap: 'Garagem', title: 'Escolha o seu carro', text: 'Toque num carro e em <b>Ativar</b>: ele vai para a pista e a carta dele vira a sua.', do: async (h) => { await h.tap((f) => f.getByText('Hatch de largada').last()); }, hold: 6000 },
  { url: '/vendedores/ana/trofeus', chap: 'Fim do GP', title: 'Prêmios e troféus', text: 'No fim do mês o gerente revela o pódio. Sua posição vale um pacote de prêmio, e o pódio vale troféu.', hold: 6500 },
  { url: '/eu', chap: 'Eu', title: 'Ponha sua foto', text: '<b>Eu → Colocar foto</b>: uma do peito para cima, de frente. O app tira o fundo sozinho. Aqui também troca a senha.', hold: 6500 },
  { cover: ['Boa corrida!', 'Dúvidas? Veja o Guia do vendedor em PDF ou fale com o gerente.'], hold: 4000, keep: true },
];
let n = 0; const tot = sc.filter((s) => !s.cover).length; for (const s of sc) if (!s.cover) s.p = ++n / tot;
module.exports = { cookie: 'ana', scenes: sc };
