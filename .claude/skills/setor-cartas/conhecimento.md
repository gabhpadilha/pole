# Conhecimento · Estúdio de cartas

O que vale hoje, conferido no código em 2026-12-08. Decisões com data ficam em `decisoes.md`.

## Carta do vendedor (já no código)
- `components/seller-card.tsx`: carta grande, proporção 5/8.3. Mostra a nota **geral** (média das notas do mês de todos os GPs fechados, "Média de N GPs"), o tier, 3 pilares (Carros, Acessórios, F&I), foto, número de corrida fantasma e nome (nome em script dourado, sobrenome grande).
- `components/mini-card.tsx`: carta pequena, proporção 5/7, para grid de pilotos e galeria de GPs (rótulo e sublabel opcionais, link opcional).
- Sem foto: silhueta SVG. Foto fica no aparelho (`photoKey` em `lib/storage-keys.ts`); recorte via `app/api/remove-bg/route.ts` (remove.bg, variável `REMOVE_BG_API_KEY`; sem ela a foto entra sem recorte).
- `components/tier-badge.tsx`: plaquinha com nome do tier na cor do tier e a nota ao lado (tamanhos sm e md).

## Tiers e acabamento
- `lib/garage.ts` `TIERS`: Rua nota 0 (#5bc8b8), Pista 70 (#ff8a3d), Elite 80 (#f5c542). `tierForScore` usa a nota da carta.
- O tier da carta vem da nota do que a carta mostra (geral na carta grande, do GP na mini).
- `app/globals.css`, `.card-face` e `[data-tier="pista"|"elite"]`: gradiente de fundo por tier (Rua grafite, Pista metal azulado mais claro, Elite dourado/escuro) e sombra mais forte a cada tier.
- Outras classes de carta: `card-panel`, `card-ghost`, `card-streak`, `card-rail`, `card-fade`, `card-photo-mask`, `card-surname`.
- Borda fina, brilho externo e número usam a variável `--livery` (cor do piloto).

## Cores dos pilotos
- `components/livery.ts`: `DRIVER_COLORS`, 20 cores (id 1 a 20, nome, hex, `darkText` para texto escuro sobre cor clara). Ex.: 1 Vermelho Corrida #e8202a, 20 Prata Titânio #cbd5e1.
- `hooks/use-driver-livery.ts`: lê a cor salva no aparelho (`liveryKey`), senão usa `seller.livery`; `setDriverLivery` grava 1 a 20.
- `app/equipe/_components/team-list.tsx`: gestor atribui a cor de cada piloto (Gestão → Equipe).

## Arte dos carros e garagem hoje
- `components/car-art.tsx`: carro de lado em SVG desenhado em código. Carroceria sempre na cor do piloto; o tier muda a personalização: Rua faixa fina; Pista faixa branca, asa esportiva, rodas prata; Elite faixa dupla dourada/branca, asa GT alta, splitter, saia, rodas douradas. Variante por último dígito do id do carro (par/ímpar). Bloqueado = cinza a 35%.
- `lib/garage.ts` `CARS`: 9 carros da Temporada 1, 3 por tier (ids `t1-<tier>-<n>`). Nomes: Rua Hatch de rua, Picape envenenada, Sedã de arrancada; Pista Turismo de pista, Cupê de rali, Esportivo turbo; Elite GT de corrida, Protótipo, Hiper lenda.
- `STARTER_CAR` "Kart de largada" (Rua), fora dos 9. Carro escolhido salvo no aparelho (`carKey`).
- Telas: `app/garagem/_components/garage-board.tsx` (carro na pista, carros por tier, objetivo e progresso) e `components/profile/conquest-modal.tsx` (tela "Parabéns" ao entrar carro novo; vistos em `seenCarsKey`).
- Detalhe de regras da garagem e dos objetivos: `docs/plano-cartas-e-garagem.md` (e ver `setor-economia`).

## Plano de arte (só plano, nada disso está no app)
- Cartas e carros no Gemini: Claude escreve os prompts, o dono gera e traz as imagens, Claude monta no app.
- Peças em camadas: fundo da carta, moldura, carro sem fundo. O carro escolhido muda o visual da carta.
- Contingência (`docs/plano-cartas-e-garagem.md`): prompt-base fixo (mesmo ângulo, luz e fundo); se não ficar bom, carros seguem em código e só as cartas vêm do Gemini; fundo liso verde/branco para recorte; Elite com cadeado e silhueta se faltar arte.
- Skins, raridades e edições planejadas (`docs/plano-gamificacao.md`): skin = moldura da carta + pintura do carro; adesivo fica fora da v1. Raridades comum/rara/épica/lendária. Comuns feitas em código (moldura base, cor, padrão, número). Calendário de 12 edições, cada uma com 1 lendária e 1 épica (arte curada, sem texto, miolo vazio) e 2 raras montadas no código; 24 artes no total, dá para estrear com 3 meses. Ano seguinte: mesma edição com selo do ano e acabamento em código (holográfico, cromado, negativo). Kits de edição preparados em lote: data, nome/tema, artes, cores e padrão das raras.
- Pintura nova de carro existente é a novidade mais barata (editar a cor no Gemini).

## Carta retrô (prévia, ainda fora do app)
- `components/retro-card.tsx` (`RetroCard`, mesmas props da `SellerCard` mais `previewScore`) e classes `retro-*` em `app/globals.css`. Vista em `/estudio`, fora da navegação.
- O tier é o material: Rua vinil gasto na cor do piloto, Pista alumínio escovado rebitado com faixa xadrez, Elite cromo e ouro com fibra de carbono.
- Cor do piloto nas três faixas da pintura (atrás da foto), no contorno do número de porta e na faixa de para-brisa com o sobrenome. Nota com borrão vermelho e ciano de fita; rodapé no texto do videocassete ("▶ Geral", "Média de N GPs"); linhas de varredura por cima.
- Tudo em código, sem arte do Gemini. Esperando o ok do dono para trocar a `SellerCard`.

## Carrinhos no Blender (teste de 2026-12-08)
- `scripts/blender/carrinhos.py`: um carrinho de brinquedo por raridade (comum hatch, rara hatch preparado, épica cupê com asa, lendária hot rod com motor cromado). A cor do piloto entra por `cor=`. Como rodar: `scripts/blender/README.md`.
- Skills `blender-*` copiadas do Cancha para `.claude/skills/` (fonte `roble3/cc-blender-skill`).
- Ainda não entram no app: falta o ok do dono, montar a carta com o carro e a revelação.

## Carros do Gemini (os 4, 2026-12-08)
- Gerados pelo dono no Gemini com `docs/prompts-carros.md`, duas vistas cada (3/4 de frente e de cima):
  - comum: hatch compacto dos anos 80, rodas de aço;
  - rara: cupê preparado, faixa dupla, rodas de 5 raios;
  - épica: cupê de corrida com carroceria larga, asa de carbono, rodas de malha;
  - lendária: protótipo com motor cromado à mostra, rodas douradas.
- `scripts/carros/pintar.py`: recorte por IA local (rembg, modelo `isnet-general-use`, gratuito) e troca da pintura para as 20 cores. Saída em `public/carros/<raridade>/{34,cima}-<hex>.webp` (160 imagens).
- Ainda não ligadas no app: a prévia trocou a garagem e a pista só para os prints, e voltou atrás.

## Carro chegando no pacote (2026-12-08)
- Vista de lado de cada carro (`lado-<hex>.webp`) e os aros recortados (`lado-roda-0|1.webp`); as posições ficam em `lib/car-art.ts` (`CAR_ART`), medidas pelo `scripts/carros/pintar.py --rodas`.
- `components/driving-car.tsx`: entra pela direita com borrão horizontal (filtro SVG) e linhas de vento. As rodas giram e desaceleram junto, o bico abaixa na freada, sai poeira atrás e o carro fica ligado, balançando de leve. Com movimento reduzido, o carro aparece já parado.
- `components/pack-stage.tsx`: o carro da raridade da moldura chega na cor do piloto (`paint`, vindo do Box) e para na frente da carta, enquanto ela sobe. O selo "Nova na coleção"/"Repetida" foi para baixo do nome.

## Pendências
- Nenhuma arte do Gemini existe ainda: carros são SVG em código e a carta é só CSS; não há pasta de imagens de carta/carro no repositório.
- Carro não aparece na carta hoje (o plano diz que o carro escolhido muda a carta); falta definir as camadas.
- Raridades (comum a lendária) e skins não existem no código; só os 3 tiers.
- Acabamento da Rua na doc é "grafite fosco"; no CSS é o gradiente grafite base (conferir se basta).
- Doc do README fala em "artes de troféus" do Gemini; troféus ainda não têm arte definida.
- Falta decidir o formato do kit de edição (pasta e linha de agenda).
