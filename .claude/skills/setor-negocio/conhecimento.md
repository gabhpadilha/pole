# Conhecimento · Negócio

O que vale hoje, conferido no código em 2026-12-08. Decisões com data ficam em `decisoes.md`.

## Quem usa (`CLAUDE.md`)
- Vendedores, no celular (mobile-first inegociável).
- Gerente da loja: é o administrador. Lança as vendas, ajusta regras e encerra o GP (`/gestao`). No protótipo qualquer um acessa; "só o gerente vê" é para o app de verdade (`README.md`).
- Dono do app: cuida do design e do produto, tem pouco tempo e prefere plano enxuto.

## O sócio e os critérios novos
- O sócio é ex-vendedor e gerente de concessionária. A conversa de 2026-12-06 com ele está em `docs/criterios-novos.md`.
- Regra da escola: bater a meta vale 70, chegar ao recorde da loja vale 100. Maior peso é sempre a venda de carro.
- Feito: F&I (meta 50%, recorde 80%, peso 15%); 3 pilares na carta (Carros 65%, Acessórios 20%, F&I 15%); nota do mês decide o GP e nota geral vai na carta; demonstrativo do cálculo.
- Retirado em 2026-12-07: ticket médio do carro (TKT). A constância (CON) saiu da conta.
- Decidido em 2026-12-06: cadastro manual da venda (Gestão, Nova venda), com a importação de planilha como opção. Carro encalhado (mais de 90 dias em estoque) vale extra, a definir.
- Decidido em 2026-12-06: GP é o mês do calendário; o gerente encerra, e até lá venda do mês ainda entra. A nota do mês tem 1 casa decimal e desempata por carros vendidos.

## Ideias do sócio (não construídas)
- Academia: vendedor anexa certificados de cursos (ex.: portal de treinamento da montadora); gerente ou sistema valida; peso de 10% a 20% na nota. É a peça para vender a versão da montadora (rede Hyundai).
- Carros por marca: escada Hyundai (HB20 Sense até Palisade) e Peugeot (208 Active até 3008) só para demonstração interna; em produto vendido a lista é configurável por loja, com imagens da marca ou da loja.
- Seminovo na troca: nota pelo quanto pagou versus a avaliação (proposta, a decidir; tabela em `docs/criterios-novos.md`).
- Versão para a montadora ou rede Hyundai: depende da Academia; nada definido de preço ou modelo comercial.

## O app roda sozinho (`docs/plano-gamificacao.md`, proposta de 2026-12-08, a aprovar)
- Princípio: o motor é automático; o conteúdo é feito uma vez; o gerente administra a loja, não o jogo; o dono só entra no extra.
- Calendário anual de 12 edições, uma por mês, repetindo a cada ano com o selo do ano ("Natal 2027") e acabamento diferente. Cada edição: 1 lendária, 1 épica e 2 raras; 24 artes no total, dá para estrear com 3 meses.
- Extras opcionais: edição especial (feirão, Black Friday), arte nova, missão especial do gerente.
- Custos recorrentes para manter no ar: planos Vercel e Supabase, domínio, créditos do remove.bg (se acabarem, a foto entra sem recorte).

## Sem dinheiro de verdade
- Fichas e pacotes (plano) vêm só das vendas; "Sem dinheiro de verdade" está em `docs/plano-gamificacao.md`.
- Status não se compra (nota, tier, pódio, troféus); coleção se ganha (skins).
- Prêmio real ligado à raridade fica a critério do gerente, fora do app.

## Aviso de protótipo (`README.md`)
- "Protótipo. Tudo usa dados fictícios (`lib/data.ts`), sem banco e sem login. O 'hoje' é fixo em 18/12/2026." A loja de exemplo é "Concessionária Exemplo".

## Pendências
- Sem preço, plano comercial, público-alvo fechado nem LGPD definidos (CLAUDE.md lista preço, versão da montadora, marca e LGPD como assuntos do setor, sem decisão registrada).
- Seminovo na troca, bônus de encalhado e peso da Academia: a decidir com o sócio.
- Uso de nomes e imagens reais de modelos (Hyundai, Peugeot): resolver questão de marca antes de vender.
- Plano de gamificação ainda não aprovado pelo dono; ao aprovar, substitui a parte de objetivos de `docs/plano-cartas-e-garagem.md`.
