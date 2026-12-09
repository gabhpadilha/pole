# Plano: gamificação que roda sozinha

Aprovado pelo dono em 2026-12-08 ("acho que fica bom assim"). Quando for implementado, substitui a parte de "objetivos que liberam carros" de `plano-cartas-e-garagem.md`. Ainda não há código.

## O princípio

O Pole precisa continuar vivo mesmo se ninguém mexer nele por um ano. Então:

- **O motor é automático.** Ninguém precisa lançar nada para o jogo acontecer.
- **O conteúdo é feito uma vez e dura para sempre.** Um calendário de 12 edições, uma por mês, que se repete a cada ano.
- **O gerente administra a loja, não o jogo.** Ele lança vendas e, se quiser, ajusta regras. Se não ajustar nada, os padrões funcionam.
- **O dono só entra para o que é extra:** edições especiais e artes novas. Nunca é obrigatório.

## As 3 camadas

### 1. O motor (feito uma vez, roda sozinho)

| Peça | Como funciona sozinha |
|---|---|
| **Fichas** | Cada venda dá fichas, que entram quando o GP é encerrado (com as vendas conferidas). As missões da semana dão fichas na hora. |
| **Missões da semana** | Toda segunda, cada vendedor recebe 3 missões sorteadas de uma lista de modelos. O alvo se ajusta à média do próprio vendedor, então ninguém recebe missão impossível ou fácil demais. |
| **Pacotes** | Comprados com fichas. Sempre têm o que sortear (ver camada 2). |
| **GP** | Abre sozinho no dia 1º. Se o gerente não encerrar até o dia 5, encerra sozinho e o pódio sai. |
| **Troféus e tier** | Saem das vendas, sem ninguém configurar. |

### 2. O conteúdo (feito uma vez, dura para sempre)

- **Coleção permanente:** comuns feitas no código, combinando moldura base, cor, padrão e número. São centenas de combinações sem nenhuma arte nova.
- **Calendário de 12 edições**, uma por mês. Exemplos: Largada (jan), Carnaval (fev), Chuva na pista (mar), Bandeirada de Natal (dez).
- **Cada edição tem:** 1 lendária e 1 épica (arte com curadoria), e 2 raras (a moldura base com a cor e o padrão da edição, feitas no código).
- **Total para o ano rodar sozinho:** 24 artes, que podem ser feitas aos poucos. Dá para estrear com 3 meses prontos.
- **Quando o ano vira:** a edição do mesmo mês volta com o selo do ano novo ("Natal 2027") e um acabamento diferente feito no código, como holográfico, cromado ou negativo. A de 2026 continua sendo rara, e a de 2027 também, mesmo sem arte nova.

### 3. O extra (opcional, quando o dono quiser)

- Edição especial: feirão, Black Friday, aniversário da loja.
- Arte nova para substituir a de um mês do calendário.
- Missão especial criada pelo gerente, como "venda um encalhado esta semana".

## Como preparar edições com antecedência (combinado em 2026-12-08)

O dono produz em lote, num fim de semana livre, várias edições de uma vez. Cada edição é um "kit" que fica guardado e entra no ar sozinho no mês certo:

- **Data:** o mês em que a edição vale.
- **Nome e tema:** por exemplo, "Chuva na pista".
- **Artes:** a lendária e a épica, sem texto e com o miolo vazio.
- **Cores e padrão das raras:** usados pelo código para montar as raras.

Cadastrar uma edição é colocar as artes numa pasta e preencher uma linha na agenda. Mês sem kit novo usa a edição do calendário daquele mês (camada 2), então nunca fica vazio.

## A economia (primeira proposta, a calibrar com dados reais)

**Fichas por venda**
- Carro vendido: 10
- Saiu com acessório: +5
- Financiado pela loja (F&I): +5
- Carro encalhado (mais de 90 dias em estoque): +10

**Outras fichas**
- Cada missão cumprida: 20, com 3 por semana.

**Pacotes** (mudou em 2026-12-08: um por raridade, sem loot box)
- Comum 60, Rara 150, Épica 400, Lendária 800 fichas. Cada pacote traz 1 carro com a carta daquela raridade, sempre um que o piloto ainda não tem.
- Um vendedor médio (12 carros por mês) ganha cerca de 180 fichas em vendas e 240 em missões, uns 420 por mês: a lendária sai em uns 2 meses.
- Fichas não vencem. Os carros de um evento ficam nos pacotes depois que ele acaba; os do evento mais novo ganham o selo "Novo".

**Prêmio do pódio do GP**
- P1: Pacote Épico.
- P2 e P3: Pacote Raro.
- Se o piloto já tem todos daquela raridade, o prêmio vira metade do preço do pacote em fichas.
- Quem completa a coleção continua ganhando.

**Sem dinheiro de verdade.** Tudo sai das vendas.

## O que é status e o que é coleção

- **Status não se compra.** São a nota, o tier (Rua, Pista, Elite), o pódio e os troféus. Mostram o quanto você vende.
- **Coleção se ganha com esforço.** São as skins: moldura da carta e pintura do carro, que aparecem na carta e na pista.
- Com essa separação, o primeiro colocado tem o que exibir e o sexto tem o que buscar.

## O que fica de fora da primeira versão

Para manter enxuto:
- Vitrine com itens que mudam todo dia: no começo, o Box vende só pacotes.
- Adesivos como terceiro tipo de skin: no começo, só moldura e pintura.
- Troca de cartas entre vendedores.
- Prêmio real ligado à raridade: fica a critério do gerente, fora do app.

## O que mantém o app no ar sem ninguém

- **Hospedagem na Vercel e banco no Supabase.** As tarefas automáticas (missões de segunda, encerramento do GP no dia 5) rodam agendadas no servidor.
- **O que ainda depende de pagamento ou renovação:**
  - o plano da Vercel e do Supabase;
  - o domínio;
  - os créditos do remove.bg. Se acabarem, a foto entra sem recorte e nada quebra.
