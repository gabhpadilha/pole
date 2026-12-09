---
name: linha-de-montagem
description: Linha de montagem de um evento do Pole: criar os carros (com a plotagem do evento), a carta de cada carro, o troféu do mês e ligar tudo no app, na ordem e no padrão de qualidade combinados. Use quando o dono pedir carros novos, cartas novas, o kit de um evento ou um troféu, ou mandar artes do Gemini de carro, carta ou troféu.
---

# Linha de montagem: par a par (carro + carta), depois o troféu

O Pole tem **um evento por mês**, como o Cancha, mas com menos skins. Cada evento traz carros com uma **plotagem** nova, cada carro vem com a **sua carta**, e o mês tem **um troféu**. O carro é a estrela; a carta é bem acabada, mas nasce do carro. Antes de começar, carregue `setor-cartas` (e `setor-economia` se mexer em pacote ou garagem) e leia `docs/plano-colecao.md`.

## Regras que não mudam

- **Par a par, carro e carta juntos.** Cada par é feito inteiro antes do próximo, na mesma conversa do Gemini: primeiro a 3/4 do carro e, logo em seguida, a carta com essa imagem anexada, para a carta sair das mesmas cores, grafismos e material. Nunca todos os carros primeiro e as cartas depois (decisão do dono em 2026-12-08: "criar o carro e a carta junto, pra ficar padrão").
- **Plotagem é o que diferencia o evento.** Pintura e grafismo (faixas, formas, patrocínios inventados sem letras, painel de número vazio) com acabamento premium de miniatura de colecionador: verniz, metálico, perolado, cromo. Não há mais cor do piloto: cada carro tem uma plotagem só.
- **Vidro com insulfilm bem escuro, sempre.** Todo prompt de carro (3/4, lado e cima) pede `very dark limo-tinted windows: almost black glass with soft studio reflections, the interior not visible through them`, e as vistas de lado e de cima repetem `the same very dark tinted windows`. Vidro transparente deixa o cinza do fundo no recorte, e simular transparência no código fica ruim (decisão do dono em 2026-12-09).
- **Anel da lendária sempre no centro da carta.** A peça solta (anel) gira atrás da carta com o centro exatamente no meio da carta, em toda tela: perfil, Garagem e abertura do pacote. Ela é desenhada dentro da caixa da carta (sem o espaço do carro embaixo), com 116% da largura da carta, recortada num círculo, e nunca pode criar rolagem lateral. Confira as três telas no tamanho do celular (decisão do dono em 2026-12-09).
- **Carro e carta combinam.** Mesma paleta (2 cores + 1 acento), mesmo grafismo e mesmo material. Confira lado a lado antes de mostrar ao dono.
- **Quem faz o quê:**

| Raridade | Carro | Carta |
|---|---|---|
| Comum | Gemini, modelo simples, plotagem simples | código, borda simples |
| Rara | Gemini, um pouco mais preparado | código, borda simples com um detalhe a mais |
| Épica | Gemini, carro de corrida | Gemini (moldura + fundo) |
| Lendária | Gemini, o mais sofisticado | Gemini (moldura + fundo + peças soltas atrás) |

- **Padrão de qualidade do Cancha** (`gabhpadilha/peladApp`, `.claude/skills/setor-cartas/receitas.md`, só leitura): a IA gera só a arte, sem texto; uma camada por mensagem; fundo preto puro nas camadas de carta; borda limpa, sem objetos presos nas laterais.
- **Nada real:** sem marca, logo, montadora, equipe, piloto ou formato reconhecível de carro real.
- **O padrão base** (carta "Largada" + hatch comum, `BASE_FRAME`) vem com a conta e fica fora dos eventos.

## As estações

### 1. Kit do evento (Direção propõe, dono aprova)
Nome do evento, tema, paleta, ideia da plotagem e a lista de pares com nome e raridade. Grave em `docs/eventos/<aaaa-mm>-<evento>.md`. Quantidade de pares por mês: a combinada com o dono (veja `decisoes.md` do setor de cartas).

### 2. Carro do par (dono gera no Gemini, Direção recorta)
- Prompt-base em `docs/prompts-carros.md`: miniatura 1:64, mesma pose 3/4 de frente, mesma luz, **fundo cinza-claro liso**. Troque o trecho da pintura pela plotagem do evento.
- Três vistas a partir da 3/4 aprovada: de cima (pista) e de lado virado para a esquerda (no pacote). Só na lendária, o vídeo da chegada (Veo, prompt no mesmo arquivo); a comum, a rara e a épica surgem paradas no pacote, sem vídeo (épica sem vídeo desde 2026-12-09).
- Recorte: `scripts/carros/pintar.py` (fundo) e `scripts/carros/video.py` (vídeo). Saída em `public/carros/<id-do-carro>/`.
- Vidros: o prompt já pede insulfilm bem escuro (decisão de 2026-12-09), então o vidro vem quase preto e o recorte não deixa cinza. Conferir num fundo escuro e ampliado; se mesmo assim sobrar cinza, pedir ao Gemini "same image, but with very dark tinted windows" em vez de corrigir no código. O `scripts/carros/vidro.py` fica só para os carros antigos.
- Prévia do carro na garagem e na pista antes de seguir.
- **Roteiros para o dono colar** em `docs/eventos/roteiros/`. Comum e rara: o roteiro tem **só o carro** (3 mensagens, uma conversa do Gemini por carro), porque a carta sai do código. Épica e lendária: carro e carta no mesmo roteiro e na mesma conversa.

### 3. Carta do par (na mesma hora, com o carro anexado)
- **Comum e rara (código):** moldura em `components/card-frame.tsx` e catálogo em `lib/skins.ts`, com a paleta e um grafismo do carro. Rara = a mesma base com um detalhe a mais (fio duplo, faixa, rebite, textura).
- **Épica e lendária (Gemini):** `docs/prompts-cartas.md`. Anexe a imagem do carro aprovado como referência de cor e material. Primeiro a carta inteira para escolher; depois moldura → fundo → peças soltas. Monte com `scripts/cartas/montar-carta.py` e registre em `lib/card-art.ts`.
- Disposição do miolo fixa (`components/car-card.tsx`): nota geral grande no alto à direita, coluna de stats, foto grande com o número apagado atrás, sobrenome grande embaixo, carro estacionado na frente da carta.

### 4. Troféu do mês (Gemini)
Um troféu por evento, objeto 3D sobre preto puro, no tema e na paleta do evento, sem texto. Vai para a galeria (que é só de troféus).

### 5. Ligar no app
Par no catálogo (carro + moldura com o mesmo id), entra nos pacotes do evento, aparece na garagem quando sai no pacote. Na garagem, tocar no carro abre o modal com a carta e o carro; **ativar o carro troca a carta junto**.
- **No código:** o carro em `lib/event-cars.ts` e, se a carta é de arte, em `lib/card-art.ts`.
- **No banco (desde 2026-12-09):** o sorteio do pacote acontece no Supabase, na tabela `catalogo_cartas`. Crie uma migração em `supabase/migrations/` com o `insert` do id `t90-<carro>` e a raridade. Aplique **só depois** que o deploy com as artes estiver no ar, senão o pacote pode sortear um carro sem arte ("Avise o gerente").

### 6. Conferir e registrar
- Prévia no celular (390 × 844) de cada par, carro e carta lado a lado, e do modal da garagem. Espere o ok do dono.
- type-check, lint e build.
- `decisoes.md` do setor de cartas (e `recusados.md` se ele recusar algo), commit e push na branch de trabalho.

## Armadilhas já vistas
- Enfeite preso na borda da carta (turbo, grade, farol) ficou ruim: recusado.
- Carro com cara de carro real (a primeira épica lembrava um BMW): refazer.
- Recorte em fundo verde falha em carro brilhante (o verde reflete): fundo cinza liso.
- Vídeo da chegada pisca se cada quadro for recortado diferente: `video.py` congela quando o carro para.
