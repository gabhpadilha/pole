# Critérios novos da nota

Conversa de 2026-12-06 com o sócio (ex-vendedor e gerente de concessionária). A regra da escola continua para tudo: bater a meta vale 70, chegar ao recorde da loja vale 100. Cada critério vira uma estatística da carta com um peso na nota; o maior peso é sempre a venda de carro.

## Feito no protótipo

- **F&I (FIN):** % dos carros vendidos que saíram financiados pela loja. Meta 50% (70), recorde 80% (100). Peso 15%.
- **Ticket médio do carro (TKT):** valor médio dos carros vendidos no mês, para quem vende 8 Creta não valer o mesmo que quem vende 8 HB20. Meta R$ 110 mil (70), recorde R$ 150 mil (100). Peso 15%. A nova venda pede o valor do carro. O antigo TKT (acessório por carro) virou APC.
- **3 pilares na carta (2026-12-06):** Carros 65% (quantidade 45 + ticket médio 20), Acessórios 20% (R$ 10 + % com acessório 5 + R$ por carro 5), F&I 15%. A constância (CON) saiu da conta. A conta continua com todas as estatísticas; a carta só agrupa.
- **Nota do mês e nota geral (2026-12-06):** a nota do mês decide a corrida do GP (pódio e vitória saem dela; carros e acessórios viraram classificações à parte). A nota geral, a da carta, é a média das notas do mês de todos os GPs fechados. Corrida por pontos foi testada em prévia e descartada: pontos e nota juntos confundiam.
- **Demonstrativo do cálculo da nota:** botão no perfil do vendedor; mostra a média dos meses e, mês a mês, cada estatística (o que fez, meta, recorde, nota e peso) e a conta final.
- **Troca de seminovo (para quando entrar):** pagou acima da avaliação não conta; na avaliação ou abaixo conta a favor. O gerente muda tudo em Regras; os pesos precisam somar 100%.
- **Retorno de F&I em R$:** aparece na aba Vendas da Carreira (ainda não entra na nota).

## Seminovo na troca (proposta, a decidir)

O gerente avalia o usado; quanto menos a loja paga acima da avaliação, melhor para a loja. A nota de cada troca sai de quanto o vendedor pagou comparado com a avaliação:

| Pagou | Nota |
|---|---|
| 10% abaixo da avaliação ou menos | 100 (o "recorde") |
| Exatamente a avaliação | 70 (a "meta") |
| 10% acima | 35 |
| 20% acima ou mais | 0 |

Exemplo: Celta avaliado em R$ 10 mil. Fechou por R$ 10 mil: 70. Precisou pagar R$ 12 mil: 20% acima, nota 0. Fechou por R$ 11 mil: 35.

A nota do mês é a média das trocas do vendedor. Quem não fez troca no mês fica sem essa estatística (não puxa a nota para baixo). Os percentuais (10% abaixo, 20% acima) seriam editáveis em Regras.

A planilha precisa de: vendedor, data, valor da avaliação, valor pago.

## Academia (ideia, a estruturar)

- Aba nova "Academia": o vendedor anexa o certificado dos cursos (ex.: portal de treinamento da montadora).
- O gerente (ou o sistema, se a montadora exportar os dados do portal) valida o certificado.
- Entra na nota com um peso de 10% a 20%. Meta e recorde: cursos concluídos no mês, ou % dos conteúdos da semana em dia.
- É a peça para vender a versão da montadora (rede Hyundai).

## Carros por marca

Para demonstração interna, os carros podem usar nomes de modelos reais, numa escada por versão e modelo (Hyundai: HB20 Sense → Comfort → Limited → Platinum → Ultimate → Creta → Santa Fe → Palisade; Peugeot: 208 Active → Allure → Griffe → 2008 → 3008). Num produto vendido, a lista fica configurável por loja, e as imagens vêm da marca ou da loja.

## Cadastro manual da venda (decidido em 2026-12-06)

O gerente lança cada venda em Gestão → Nova venda, em vez de só importar a planilha do sistema. Motivos: é mais seguro (ninguém edita a planilha sem querer antes de importar) e dá para registrar o que o sistema da loja não exporta. A importação de planilha fica como opção.

Campos: vendedor, data, carro (modelo e versão), 0km ou seminovo, data de entrada no estoque, acessórios (R$), financiado pela loja (F&I) e retorno do banco, troca (usado, avaliação do gerente, valor pago).

- **Carro encalhado:** mais de 90 dias em estoque. Vender um encalhado vale ponto extra (a definir: estatística com meta e recorde, ou bônus fixo na nota).
- **Cuidado:** numa loja com 50 vendas no mês são 50 lançamentos. O formulário precisa ser rápido no celular, e o retorno do F&I pode ser completado depois.

## Encerramento do GP (decidido em 2026-12-06)

- O GP é o mês do calendário: começa sozinho no dia 1º e termina no último dia.
- Depois que o mês vira, o GP que passou espera o gerente. Até ele encerrar, venda lançada com data desse mês ainda entra nele (para carro faturado no fim do mês e lançado depois).
- O gerente encerra em Gestão → Encerrar o GP. Daí nenhuma venda com data desse mês entra mais, e a revelação mostra o pódio do P3 ao vencedor, um toque por vez, para mostrar na reunião.
- No protótipo, o encerramento fica salvo só no aparelho.

## Ordem do GP com casa decimal (decidido em 2026-12-06)

- A nota do mês que ordena o GP tem uma casa decimal: 79,2 fica na frente de 79,1. Classificação, Placar, pódio e revelação mostram assim.
- Só se der igual até a casa decimal desempata quem vendeu mais carros.
- A carta continua com a nota inteira, como um overall.
