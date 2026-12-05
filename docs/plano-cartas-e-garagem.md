# Plano: cartas, carros e garagem

Combinado com o dono do projeto em 2026-12-05. Ainda é plano: nada daqui foi construído além do esqueleto.

## Como as artes vão ser feitas

- Cartas e carros são desenhados no **Gemini**. O Claude escreve os prompts, o dono gera lá e traz as imagens; o Claude monta no app.
- **O carro muda a carta:** a carta do vendedor usa o visual do carro que ele escolheu (cores, faixas, o próprio carro na carta). Carro e carta são pensados juntos, em par.
- As peças vêm separadas, em camadas: fundo da carta, moldura, carro sem fundo. Assim o app monta qualquer combinação de vendedor + carro sem pedir uma imagem nova para cada um.

## Tiers (níveis)

- O tier é a classe que sai da nota da carta: **D, C, B, A, S, X** (como no Forza).
- Chegou num tier num GP, ele fica liberado para sempre e abre a **garagem daquele tier**.
- Cada tier tem alguns carros (a decidir: 3 por tier?).

## Conquistar os carros (não é dado)

O tier só abre a garagem. Cada carro precisa ser conquistado. Duas formas em estudo; o dono quer algo simples:

1. **Desafios (sem moeda):** cada carro tem um desafio ligado à venda de verdade. Ex.: "bata a meta de acessórios", "fique no pódio duas vezes", "venda 5 carros com acessório na mesma semana". Cumpriu, o carro é dele.
2. **Moedas:** vendas rendem moedas (ex.: 1 por carro, 1 por R$ 1.000 em acessório) e o carro é comprado na loja do tier. Exige cuidar de preço e saldo.

Recomendação do Claude: desafios. Não precisa de economia para equilibrar e premia exatamente o que o gerente quer ver.

## Plano de contingência

- **Se o Gemini não acertar a consistência** (cada carro num estilo, perspectiva diferente): usar um prompt-base fixo com o mesmo ângulo, luz e fundo para todos, e trocar só o modelo e a cor; se ainda assim não ficar bom, os carros ficam no desenho em código (o que está no app hoje) e só as cartas vêm do Gemini.
- **Se o recorte do fundo falhar:** pedir ao Gemini o carro já em fundo liso (verde ou branco) para recortar fácil, ou usar o recorte grátis do Cancha Club.
- **Se faltar tempo para todos os tiers:** lançar com D, C e B prontos; A, S e X aparecem com cadeado e silhueta até a arte chegar.
- **Se a garagem ficar complicada para os vendedores:** voltar à regra simples de hoje (bateu o tier, ganhou o carro do tier) sem perder nada do que foi feito.
