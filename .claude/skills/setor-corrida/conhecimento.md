# Conhecimento · Corrida

O que vale hoje, conferido no código em 2026-12-08. Decisões com data ficam em `decisoes.md`.

## GP e as duas notas
- Cada mês é um GP (`months` em `lib/data.ts`: 2026-06 a 2026-12; o último, `CURRENT_MONTH`, está em andamento). Começa no dia 1º e termina no último dia.
- **Nota do mês** = média com pesos das estatísticas do mês (`cardScore`, `lib/score.ts`). Decide a corrida: pódio e vitória.
- **Nota geral** = média das notas do mês de todos os GPs fechados (`averageScore`); é o número da carta e não zera na virada. A carta mostra inteiro (`displayScore`: só o recorde dá 100, o resto limita em 99).
- Carros e acessórios são classificações à parte (`Race = "score" | "cars" | "accessories"`, `lib/standings.ts`); só a nota dá vitória/pódio.
- Detalhes e decisões: `docs/criterios-novos.md`.

## Regra da escola e pilares
- `GOAL_SCORE = 70` (bateu a meta) e `RECORD_SCORE = 100` (recorde); entre os dois, linha reta; abaixo da meta, 0 a 70 proporcional (`ruleScore`).
- Pilares da carta (`PILLARS`): Carros 65% (VOL 65), Acessórios 20% (ACE 10 + PEN 5 + APC 5), F&I 15% (FIN). CON (constância) tem peso 0, só estatística.
- Padrões (`lib/default-settings.ts`, meta/recorde): VOL 12/recorde da loja (ou 24), ACE R$ 10 mil/recorde da loja (ou 20 mil), FIN 50/80 %, PEN 50/90 %, APC R$ 800/1.500, CON 4/6 meses.
- A meta de carros da loja é `MONTHLY_GOAL_CARS = 12` (`lib/default-settings.ts`).

## Regras editadas pelo gerente (`/regras`)
- Meta e recorde de cada estatística e o peso (%) na nota. Pesos precisam somar 100; recorde precisa ser maior que a meta (`rules-form.tsx`, `parseSettings`).
- Salvo só no aparelho (`SETTINGS_KEY = "pole:regras"`). Valor quebrado ou fora da regra volta ao padrão.

## Tiers
- `TIERS` (`lib/garage.ts`): Rua (0), Pista (nota 70 num GP), Elite (nota 80 num GP). Chegou uma vez, fica aberto. Garagem e carros: `docs/plano-cartas-e-garagem.md`.

## Tabuleiro e classificação
- Volta = `LAP_SQUARES = 20` casas; na nota, 1 casa = 5 de nota (`SCORE_PER_SQUARE`), nota 100 = volta completa. Cars: 1 casa por carro; acessórios: 1 casa por R$ 1.000 (só nas classificações à parte).
- Marcos no tabuleiro (`app/gp/_components/gp-board.tsx`): casa 14 (nota 70), 16 (80), 20 (100).
- Pista animada (`app/gp/_components/race-board.tsx`): cenário (grama, brita, arquibancada, refletores) e faixas e zebras correndo; cada carro na pista é a skin ativa do piloto (o hatch, sem skin), com tremor e rastro. Movimento reduzido: pista parada.
- `/gp`: dia X de N, dias para a bandeirada, "rádio da corrida" (ultrapassagem na P1, 10/15/20 carros), tabuleiro, classificação, destaques (mais carros, mais acessórios), link para `/historico`.
- Nota que ordena (`exactMonthScore`): uma casa decimal, máx. 99,9 (só o recorde em tudo dá 100). Desempate se igual na casa decimal: mais carros; na corrida de carros, mais acessórios.
- Classificação e pódio usam as regras padrão, não as salvas no aparelho (`monthScore`, `exactMonthScore` leem `getDefaultSettings()`).

## Encerrar o GP e revelação
- `/gestao/encerrar` (`CARD_MONTH` = último GP encerrado, hoje 2026-11): botão com confirmação; depois, revelação do P3, P2 e vencedor, um toque por vez, e mais um toque para a classificação inteira. Dá para rever.
- Marca salva só no aparelho (`closedGpKey`, `pole:gp-encerrado:<mês>`). No lançamento de venda, data de 2026-11 ainda "entra" no GP até o encerramento (`sale-form.tsx`).

## Troféus, insígnias e recordes
- Troféus (`lib/trophies.ts`): `win` (P1), `podium` (P2/P3), `store-record` e `stat` (o melhor do GP em cada uma das 6 estatísticas; empate dá a todos; zero não dá; o CON entra); vitória e pódio só pela nota do mês; GP atual não conta. Ficam na Sala de troféus (`/vendedores/[id]/trofeus`), nunca na carta.
- Recorde da loja = maior mês em carros e em acessórios entre GPs encerrados (`getStoreRecords`); mostrado em `/historico` e nas Novidades.

## Histórico
- `/historico`: recordes da loja e, por GP encerrado, o pódio pela nota + "Ver pódio" (`/historico/[mês]`: pôster do vencedor, as 3 classificações, botão de compartilhar). Mês não encerrado dá 404.

## Lançamento de vendas (Gestão)
- `/nova-venda`: vendedor, data, carro, 0km/seminovo, entrada no estoque (mais de 90 dias = encalhado), acessórios, F&I, troca (nota da troca: avaliação = 70, 10% abaixo = 100, 20% acima = 0). Protótipo: nada é salvo.
- `/importar`: CSV `data;vendedor;tipo;valor` (`;` ou `,`; tipo Veículo/Acessório; `lib/csv.ts`), com pré-visualização e linhas com problema. Nada é salvo.
- `/vendas`: histórico do gerente por GP (filtros de vendedor, origem e busca; lotes de planilha com "Desfazer importação"). `/vendas/[id]` corrige ou apaga a venda; GP encerrado fica só leitura.

## Dados fictícios
- 8 vendedores e 7 meses em `lib/data.ts`; "hoje" fixo em `DEMO_TODAY` = 18/12/2026; "ontem" fixo (`yesterdayCars`) alimenta as setas de posição.

## Pendências
- Código x docs: `README.md` abre dizendo "duas corridas por GP (carros e acessórios)"; no código a corrida é a nota, e carros/acessórios são classificações à parte (o próprio README diz isso mais abaixo).
- Código x docs: `docs/criterios-novos.md` diz que o GP passado espera o gerente; no código todo mês antes do atual já conta como encerrado (`closedMonths`), e o encerramento só marca o aparelho. `LAST_MONTH = "2026-11"` está fixo em `sale-form.tsx`.
- Regras salvas pelo gerente não mudam classificação, pódio nem troféus (só carta e telas do aparelho).
- Encalhado "vale ponto extra" e nota de troca ainda não entram na nota (a decidir, `docs/criterios-novos.md`).
- **Cada GP encerrado fica com a regra que valia nele** (desde 2026-12-10): a regra salva vale do mês dela em diante (`regras.vale_desde`), a carta e a nota geral calculam cada GP com a regra dele (`SellerNumbers.settings`), e o recorde da regra padrão é o dos GPs de antes daquele mês (`baseSettings(month)`). Um recorde novo só passa a contar no GP seguinte.
- Nenhuma venda lançada ou importada é gravada: depende do banco.
