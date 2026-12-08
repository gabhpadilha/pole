# Plano: cartas, carros e garagem

Combinado com o dono do projeto em 2026-12-05. Ainda é plano: nada daqui foi construído além do esqueleto.

## Cores dos pilotos e personalização (decidido em 2026-12-07)

- **20 cores oficiais de piloto:** definidas para manter contraste no fundo grafite e não confundir um carro com outro na pista.
- **Atribuição no cadastro:** o gestor escolhe a cor de cada vendedor em Gestão → Equipe (a tela mostra quais cores já estão com outro piloto).
- **A cor pertence ao piloto:** acompanha o vendedor na carta, nos carros, na pista e na classificação.
> Atualização 2026-12-08: a cor do piloto saiu do app. A carta usa a cor do tier e os carros ficam na pintura original.

- **Na carta:** o acabamento do fundo segue o **tier** (Rua = grafite fosco, Pista = metal escovado, Elite = ouro e carbono), enquanto a borda fina, o brilho externo e o número em contorno usam a **cor do piloto**.
- **Nos carros:** a cor base da carroceria é sempre a **cor do piloto**; a **raridade/tier** muda a personalização (Rua = acabamento limpo de rua; Pista = faixa esportiva, aerofólio e rodas prata; Elite = faixa dupla dourada/branca, asa GT alta, splitter e rodas douradas).

## Como as artes vão ser feitas

- Cartas e carros são desenhados no **Gemini**. O Claude escreve os prompts, o dono gera lá e traz as imagens; o Claude monta no app.
- **O carro muda a carta:** a carta do vendedor usa o visual do carro que ele escolheu (cores, faixas, o próprio carro na carta). Carro e carta são pensados juntos, em par.
- As peças vêm separadas, em camadas: fundo da carta, moldura, carro sem fundo. Assim o app monta qualquer combinação de vendedor + carro sem pedir uma imagem nova para cada um.

## Tiers (níveis)

Decidido em 2026-12-05: **3 tiers para começar** (6 era demais); dá para abrir mais depois.

| Tier | Abre com | Ideia |
|---|---|---|
| **Rua** | todo mundo começa aqui | a garagem de entrada |
| **Pista** | nota 70 num GP (bateu a meta) | casa com a regra da escola: passou de ano, subiu de tier |
| **Elite** | nota 80 num GP | para quem foi bem além da meta (era 90; baixou para 80 em 2026-12-05 para ser alcançável no começo) |

- Chegou num tier num GP, ele fica liberado para sempre e abre a **garagem daquele tier**.
- **3 carros por tier, um objetivo por carro** (9 carros, 9 objetivos).
- Fora da garagem, todo vendedor ganha um **carro de largada** ao entrar, para ter com o que correr desde o primeiro dia. Ele não conta entre os 9.

## Conquistar os carros: objetivos

Decidido em 2026-12-05: **objetivos, sem moeda**, como os objetivos do Cancha Club. O tier só abre a garagem; cada carro tem um objetivo ligado à venda de verdade. Primeira proposta, para o gerente ajustar:

| Tier | Carro | Objetivo |
|---|---|---|
| Rua | 1 | vender 10 carros num mês |
| Rua | 2 | bater a meta de acessórios uma vez |
| Rua | 3 | 50% dos carros com acessório num mês |
| Pista | 1 | bater a meta de carros em 2 GPs seguidos |
| Pista | 2 | terminar um GP no pódio |
| Pista | 3 | 70% dos carros com acessório num mês |
| Elite | 1 | vencer um GP |
| Elite | 2 | nota 80 em 3 GPs |
| Elite | 3 | quebrar um recorde da loja |

## Regras da garagem (decididas em 2026-12-05)

- **Cada vendedor tem a própria garagem.** O que ele conquista é dele para sempre: se a nota cair e ele descer de tier, os carros continuam com ele e ele pode correr com qualquer um.
- **A carta mostra o mês:** se a nota cair de Elite para Pista, a carta desce naquele GP. É o "puxão de orelha", sem tirar nada.
- **Entrega automática:** no GP em que o vendedor tem o tier do carro e já cumpriu o objetivo, o carro cai na garagem sozinho. Ninguém precisa comprar nem confirmar.
- **Objetivo cumprido antes do tier não se perde:** o carro fica esperando e chega no primeiro GP em que ele tiver o tier.
- **Parabéns:** quando o vendedor abre o app e tem carro novo, aparece a tela "Parabéns, você conquistou o carro X, tier Y".
- **Aba Objetivos** no lugar de loja: mostra o lançamento atual, os carros por tier, o objetivo e o progresso de cada um.

## Manter vivo: lançamentos

- Carros novos entram em **lançamentos**, no ritmo que a loja quiser: mensal, trimestral, semestral ou de evento (feirão, Black Friday, aniversário da loja).
- Cada lançamento traz carros por tier com objetivos novos; os carros antigos continuam valendo como coleção.
- Carro de evento só sai naquele período e não volta: vira raridade.
- Pinturas novas para carros que já existem são o jeito mais barato de ter novidade (no Gemini, é só editar a cor).

## Plano de contingência

- **Se o Gemini não acertar a consistência** (cada carro num estilo, perspectiva diferente): usar um prompt-base fixo com o mesmo ângulo, luz e fundo para todos, e trocar só o modelo e a cor; se ainda assim não ficar bom, os carros ficam no desenho em código (o que está no app hoje) e só as cartas vêm do Gemini.
- **Se o recorte do fundo falhar:** pedir ao Gemini o carro já em fundo liso (verde ou branco) para recortar fácil, ou usar o recorte grátis do Cancha Club.
- **Se faltar tempo para todos os tiers:** lançar com Rua e Pista prontos; Elite aparece com cadeado e silhueta até a arte chegar.
- **Se a garagem ficar complicada para os vendedores:** voltar à regra simples de hoje (bateu o tier, ganhou o carro do tier) sem perder nada do que foi feito.
