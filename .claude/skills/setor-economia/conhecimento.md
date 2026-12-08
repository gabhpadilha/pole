# Conhecimento · Economia do jogo

O que vale hoje, conferido no código em 2026-12-08. Decisões com data ficam em `decisoes.md`.

## Já no código (protótipo, dados fictícios em `lib/data.ts`, "hoje" fixo em 18/12/2026)
- **Coleção da Temporada 90 (desde 2026-12-08):** comum e rara do pacote são pares carro + carta (`lib/event-cars.ts`, ids `t90-<carro>`). A Garagem é a coleção (`app/garagem/_components/car-collection.tsx`): ativar um carro grava `equipped` e a carta do perfil segue o par. Épica e lendária ainda saem como molduras avulsas da edição. A garagem por objetivos saiu da tela (o `lib/garage.ts` ainda é usado pelos tiers e pelo pôster do pódio).
- **Sem banco, sem login.** Foto, carro escolhido, cores, regras e a economia ficam só no aparelho (`lib/storage-keys.ts`).
- **Fichas e Box (protótipo, desde 2026-12-08):** `lib/economy.ts` e `lib/skins.ts`, salvos em `pole:economia:<id>` (`hooks/use-economy.ts`). Saldo = vendas do GP atual (carro 10, com acessório +5, financiado +5) + missões cumpridas (20 cada) + repetidas − gasto. 3 missões por semana sorteadas por vendedor e semana, alvo de 1/4 da média mensal. Pacotes: boas-vindas (1 rara), pódio do último GP (P1 épica, P2/P3 rara), edição do mês (100 fichas), Pacote Lendário do Vácuo (a cada 10 pacotes abertos; é a Garra do Cancha com outro nome). Skins da v1 são só molduras: 24 comuns no código e 12 edições (2 raras, 1 épica, 1 lendária cada, provisórias no código).
- **Tiers** (`lib/garage.ts` `TIERS`): Rua 0, Pista 70, Elite 80, pela nota da carta no GP. Chegou ao tier, a garagem dele abre.
- **Garagem por objetivos** (`lib/garage.ts`): `CARS` com 9 carros (3 por tier), `LAUNCHES` com 1 lançamento, "Temporada 1" (GPs 2026-06 a 2026-12).
- **Entrega automática**: `evaluateGarage` passa os GPs em ordem; o carro cai no primeiro GP em que o objetivo está cumprido e o vendedor tem o tier do carro. Objetivo cumprido sem tier fica `isWaitingTier`. Carro entregue é para sempre, mesmo se a nota cair.
- **Carro de largada** `STARTER_CAR` (Kart de largada, Rua): todo vendedor tem, não conta entre os 9. Sem escolha salva, corre com o último carro conquistado (`hooks/use-garage.ts`).
- **Objetivos como estão no código**: Rua: 10 carros num GP; meta de acessórios num GP; 50% dos carros com acessório. Pista: meta de carros em 2 GPs seguidos; pódio num GP; 70% com acessório. Elite: nota 80 em **2** GPs; vencer um GP (P1); quebrar recorde da loja. Metas vêm de `settings.volume.goal` e `settings.accessories.goal`.
- **Telas**: Garagem (`app/garagem`, aba "Garagem") com objetivo e progresso; "Parabéns" em `components/profile/conquest-modal.tsx`.
- **Insígnias** (`lib/badges.ts`, 12 definições, bronze/prata/ouro): do mês (repetem a cada GP): 10/15/20 carros ("Bandeirada"), R$ 10/15/20 mil em acessórios, Meta batida (12 carros, `MONTHLY_GOAL_CARS`), Vitória (P1 na nota), Pódio (top 3). De carreira (uma vez): Sequência (pódio em 3 GPs seguidos), 50 e 100 carros na carreira. Vitória e pódio só valem com o GP fechado. Aparecem no perfil (`components/profile/profile-view.tsx`). Não dão fichas nem itens.
- **Nota**: nota do mês decide a corrida (pódio); nota geral é a da carta. Pesos Carros 65 / Acessórios 20 / F&I 15 (README e `docs/criterios-novos.md`).
- Encerrar GP é manual pelo gestor (Gestão); venda lançada com data do mês anterior ainda entra no GP até ele encerrar.

## Plano aprovado (`docs/plano-gamificacao.md`): o que ainda não está no código é encalhado, GP automático no dia 5, banco e edições especiais
- Princípio: motor automático, conteúdo feito uma vez, gerente administra a loja e não o jogo, dono só entra no extra.
- **Fichas por venda**: carro 10; com acessório +5; financiado (F&I) +5; encalhado (mais de 90 dias) +10. Missão cumprida: 20.
- **Missões**: toda segunda, 3 por vendedor, sorteadas de uma lista de modelos, alvo ajustado à média do próprio vendedor.
- **Pacotes** (vendidos no Box, só pacotes na v1): 100 fichas, 3 itens. Chances: comum 70%, rara 22%, épica 7%, lendária 1%. Média de 12 carros/mês dá cerca de 180 fichas em vendas + 240 em missões, uns 4 pacotes por mês.
- **Prêmio do pódio**: P1 pacote com 1 épica garantida; P2 e P3 pacote com 1 rara garantida.
- **Repetida vira fichas**: comum 5, rara 15, épica 40, lendária 100.
- **GP automático**: abre no dia 1º; se o gerente não encerrar até o dia 5, encerra sozinho (tarefas agendadas no servidor, Vercel + Supabase).
- **Calendário de 12 edições** que se repete por ano com selo novo; edições especiais (feirão, Black Friday, aniversário) e missão especial do gerente são extras opcionais.
- **Status não se compra** (nota, tier, pódio, troféus); **coleção se ganha** (skins). Sem dinheiro real. Fora da v1: vitrine diária, adesivos, troca entre vendedores, prêmio real por raridade.
- Custos que dependem de renovação: Vercel, Supabase, domínio, créditos remove.bg.

## Pendências
- **Código x doc**: Elite 1 é "Nota 80 em 2 GPs" em `lib/garage.ts` e "3 GPs" em `docs/plano-cartas-e-garagem.md`.
- O plano de gamificação diz que substitui a parte de "objetivos que liberam carros" do plano de garagem; falta decidir o destino dos 9 carros por objetivo e das telas de garagem atuais.
- `docs/plano-cartas-e-garagem.md` cita "aba Objetivos no lugar de loja"; no app a aba é Garagem e não há loja nem Box.
- Números da economia são "primeira proposta, a calibrar com dados reais".
- Encalhado: `docs/criterios-novos.md` deixa "a definir" se vira estatística da nota ou bônus; o plano dá +10 fichas. Falta o campo de data de entrada no estoque no lançamento de venda.
- Insígnias não têm ligação com fichas ou pacotes no plano.
- Falta banco (Supabase) e login para fichas, missões e pacotes existirem; hoje tudo é localStorage.
