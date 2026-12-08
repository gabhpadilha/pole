# Plano: coleção de carros e cartas (Temporada 90)

Combinado com o dono em 2026-12-08. Substitui os carros por objetivo da garagem (`lib/garage.ts`) e as molduras soltas do Box (`lib/skins.ts`), quando for para o código.

## A regra

- **Cada carro vem com a sua carta.** O par (carro + moldura da carta) sai junto no pacote e segue a mesma temática.
- **O padrão vem com a conta** e fica fora da coleção: a carta base "Largada" (borda de aço escovado, faixas vermelha e branca do Pole) com o hatch comum que já temos. Ninguém ganha nem perde esse par.
- **A garagem vira a coleção:** mostra os pares que o piloto tem e os que faltam. Os 9 carros por objetivo (10 carros num GP, pódio etc.) saem.
- **Primeiro evento, tema Stock Car anos 90 (nome provisório "Temporada 90"):** 12 pares, 3 por raridade.

| Raridade | Carta | Carro |
|---|---|---|
| Comum (3) | código, borda simples | Gemini, simples |
| Rara (3) | código, borda simples com um detalhe a mais | Gemini, simples, um pouco mais preparado |
| Épica (3) | Gemini (moldura + fundo) | Gemini, carro de corrida |
| Lendária (3) | Gemini (moldura + fundo + peças soltas atrás) | Gemini, o mais sofisticado |

Os outros carros do Gemini que já temos (cupê rara, carro de corrida épico, protótipo lendário) saem: os 12 são novos, já no tema. Fica só o hatch, que vira o carro padrão.

## Ordem

1. **Padrão base** (carta e carro que vêm com a conta): aprovado em 2026-12-08.
2. **Os 12 carros:** a Direção propõe os nomes e o desenho de cada um no tema; o dono gera no Gemini (`docs/prompts-carros.md`, com o carro do tema na mesma pose e luz de sempre); a Direção recorta.
3. **Cartas comuns e raras** em código, uma por carro, nas cores e grafismos do carro dela: aprovadas e no app em 2026-12-08.
4. **Cartas épicas e lendárias** no Gemini (`docs/prompts-cartas.md`): primeiro a carta inteira para escolher o estilo, depois as camadas.
5. **Ligar no app:** pacotes do Box sorteiam pares, garagem vira a coleção, a carta do perfil usa o par escolhido, a pista e a chegada do pacote usam o carro do par.

## Garagem, galeria e eventos (2026-12-08)

- **O carro é a estrela.** Cada evento traz carros com uma plotagem nova, de acabamento premium; a carta nasce do carro e combina com ele.
- **Garagem:** os carros que o piloto ganhou nos pacotes. Tocar no carro abre um modal com a carta e o carro. Ativar o carro troca a carta junto.
- **Galeria:** só os troféus. Um troféu por evento, feito no Gemini.
- **Eventos mensais**, como no Cancha, com menos skins.
- Passo a passo de cada evento: skill `linha-de-montagem`.

## O que segue valendo

- Disposição da carta (referência do dono): nota geral grande no alto à direita, coluna de stats, foto grande com o número apagado atrás, sobrenome grande embaixo e o carro estacionado na frente.
- Borda limpa: nada preso nas laterais. Nada de marca, logo ou carro real.
- Chances, fichas, repetidas e prêmios do pódio continuam os de `docs/plano-gamificacao.md`.
