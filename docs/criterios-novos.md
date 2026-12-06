# Critérios novos da nota

Conversa de 2026-12-06 com o sócio (ex-vendedor e gerente de concessionária). A regra da escola continua para tudo: bater a meta vale 70, chegar ao recorde da loja vale 100. Cada critério vira uma estatística da carta com um peso na nota; o maior peso é sempre a venda de carro.

## Feito no protótipo

- **F&I (FIN):** % dos carros vendidos que saíram financiados pela loja. Meta 50% (70), recorde 80% (100). Peso 15%.
- **Ticket médio do carro (TKT):** valor médio dos carros vendidos no mês, para quem vende 8 Creta não valer o mesmo que quem vende 8 HB20. Meta R$ 110 mil (70), recorde R$ 150 mil (100). Peso 15%. A nova venda pede o valor do carro. O antigo TKT (acessório por carro) virou APC.
- **Pesos por estatística:** carros 50%, ticket médio 15%, acessórios 20%, F&I 15%; PEN, APC e CON com peso 0 (só aparecem na carta). O gerente muda tudo em Regras; os pesos precisam somar 100%.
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
