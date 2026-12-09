# Lista de tarefas do Pole

Pedidos do dono do app. A mais nova em cima dentro de cada status. Quando uma tarefa começar, carregue o setor dela.

## A fazer (pedido de 2026-12-09)

### 1. Início: slider de novidades e campanhas
- **O que é:** um carrossel no Início com novidades do app, campanhas da loja, eventos do mês etc., igual ao `NewsSlider` do Cancha Club (`peladApp/app/_components/news-slider.tsx`, só leitura).
- **Junto:** revisão geral do Início (`app/page.tsx`).
- **Setor:** Interface.
- **Em aberto:**
  - Quem cria os slides de campanha: o gerente (pela Gestão) ou só o dono do app?
  - O que mais muda no Início além do slider?

### 2. Box: missões controladas pelo gerente
- **O que é:** hoje as missões da semana são fixas (`lib/economy.ts`: carros, com acessório, financiados, acessórios). Passam a ser uma regra que o gerente ajusta em **Regras** (`app/regras`), junto com as regras do GP.
- **O gerente decide:**
  - quais desafios valem na semana;
  - a meta de cada um;
  - quantas fichas cada um paga (o peso).
- **Motivo:** o dono acha mais justo a loja decidir, porque conhece a própria realidade.
- **Setores:** Economia (missões e fichas) e Corrida (tela de Regras).
- **Em aberto:**
  - Se o gerente não mexer, ficam as missões padrão de hoje? (Mantém o princípio de o jogo rodar sozinho.)
  - O gerente pode criar desafios novos ou só escolher de uma lista e mudar meta e fichas?
  - Tem teto de fichas por semana, para não inflacionar a Box?

### 3. Corrida: pista animada no Blender
- **O que é:** a pista fica sempre em movimento. Como a câmera é de cima, a **pista é que se move** e os carros ficam parados, o que dá a sensação de velocidade.
- **Como:**
  1. renderizar no Blender um trecho de pista que emenda sem corte (loop);
  2. exportar leve para o celular (vídeo curto ou imagem que se repete);
  3. a tela só faz o loop correr.
- **Cuidado:** respeitar `prefers-reduced-motion` (pista parada).
- **Setores:** Corrida (tabuleiro) e Estúdio de cartas (tema retrô).
- **Em aberto:**
  - A velocidade muda conforme a posição ou a nota do piloto?
  - Os carros balançam um pouco ou ficam fixos?

### 4. Eu: página de troféus (galeria)
- **O que é:** tirar os troféus da tela Eu e criar uma página só deles, em formato de galeria. Na Eu fica só um atalho.
- **Setores:** Interface e Corrida (troféus).
- **Em aberto:**
  - Mostrar também os troféus que o piloto ainda não ganhou (apagados), como meta?
  - A galeria é só do próprio piloto ou dá para ver a de um colega?

### 5. Estatísticas do vendedor
- **O que é:** uma página com o desempenho de vendas detalhado do piloto, como as estatísticas do atleta no Cancha Club.
- **De onde vêm os dados:** o que o gerente já informa ao lançar a venda (`app/nova-venda`): carros, acessórios, financiamento etc.
- **Exemplos de números:** vendas por mês, evolução da nota, melhor GP, % financiado, acessórios por carro, sequência de semanas batendo missão.
- **Setores:** Interface e Corrida.
- **Em aberto:**
  - Quais números são os mais importantes para o vendedor?
  - Pode comparar com a média da loja?
  - Fica em página própria ou dentro do perfil do piloto?

## Feito

(nada ainda)
