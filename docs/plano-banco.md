# Plano do banco do Pole no Supabase

**Situação:** proposta de 2026-12-09, esperando a aprovação do dono. Nada foi criado.
Projeto na organização **pole-app**, região **sa-east-1** (São Paulo). Ainda não aparece nas sessões: o conector do Supabase precisa ser reconectado escolhendo a pole-app.

## Resumo para o dono
- Cada loja fica separada no banco. O gerente lança vendas, muda as regras, cadastra vendedores e encerra o GP. O vendedor entra pelo celular com um código que chega no e-mail dele.
- As fichas são contadas no servidor e o celular só mostra o saldo. Pacote só abre no servidor, então ninguém inventa fichas nem carros.
- A migração vai em 8 passos pequenos, e o app continua funcionando depois de cada um. Os dados fictícios viram a "Loja Demo", para mostrar o app a clientes.

## Decisões do dono (com recomendação)
1. **Login por e-mail com código (grátis) ou por SMS/WhatsApp (pago por mensagem)?** Recomendo e-mail agora e telefone depois, se os vendedores reclamarem.
2. **Regra nova vale para quê?** Recomendo: para o GP aberto e os próximos. GP encerrado fica como estava.
3. **Venda corrigida ou apagada pelo gerente mexe nas fichas?** Recomendo que sim, porque as fichas saem das vendas. O saldo pode ficar negativo até a próxima venda; o Box mostra 0.
4. **Plano grátis ou pago?** Recomendo testar no grátis e passar para o Pro antes da primeira loja pagante (backup e projeto que não pausa).

## 1. Tabelas (técnico)
| Tabela | Colunas principais | Chaves e observações |
|---|---|---|
| `lojas` | id uuid, nome, fuso (`America/Sao_Paulo`) | pk id |
| `perfis` | id uuid, loja_id, user_id (auth.users, vazio até o 1º login), nome, email, numero_corrida, papel (`gerente`/`vendedor`), corre bool, ativo, foto_path, par_equipado, carros_vistos text[] | unique(loja_id, numero_corrida), unique(email), unique(user_id) |
| `gps` | id, loja_id, mes date, status (`aberto`/`encerrado`), encerrado_em, encerrado_por | unique(loja_id, mes). Substitui `pole:gp-encerrado:` e o `LAST_MONTH` fixo |
| `regras` | loja_id, vale_desde, settings jsonb (formato de `ScoreSettings`) | pk(loja_id, vale_desde). Guarda o histórico |
| `vendas` | id, loja_id, vendedor_id, data, modelo, tipo (0km/seminovo), e_veiculo, estoque_desde, acessorios_rs, financiado, retorno_rs, troca jsonb, origem (manual/csv), criado_por | index(loja_id, data) |
| `gp_resultados` | gp_id, vendedor_id, carros, acessorios, com_acessorio, financiados, retorno, nota, posicao | pk(gp_id, vendedor_id). "Foto" do encerramento |
| `catalogo_cartas` | id (`t90-...`), raridade, evento, ativo | Ids de `lib/event-cars.ts`; a arte segue no código |
| `colecao` | vendedor_id, carta_id, quantidade, primeira_em | pk(vendedor_id, carta_id) |
| `fichas_movimentos` | id, vendedor_id, loja_id, delta, motivo (pacote/repetida/ajuste), ref, criado_em | Só o que não sai das vendas |
| `missoes` | vendedor_id, semana, tipo, alvo | unique(vendedor_id, semana, tipo) |
| `presentes` | id, vendedor_id, tipo (boas-vindas/podio), raridade, ref, aberto_em | Criados no encerramento |

**O que é calculado e onde:**
- **Views:** `resultados_mes` (substitui `getResults`), `progresso_missoes` (missão contra as vendas reais da semana), `saldo_fichas` (fichas das vendas + 20 por missão + `fichas_movimentos`).
- **No app:** nota do mês, nota geral, classificação, desempate, tiers e insígnias, com `lib/score.ts` e `lib/standings.ts`. A conta fica num lugar só.
- **No encerramento:** as notas são gravadas em `gp_resultados` e o passado não é recalculado.
- **Missões:** `missoes_da_semana()` cria as 3 na primeira abertura da semana, sem agendador.

## 2. Quem vê o quê (RLS, técnico)
- Funções `security definer stable`: `minha_loja()`, `meu_perfil()`, `sou_gerente()`, lidas de `perfis` por `auth.uid()`.
- **`lojas`, `perfis`, `gps`, `regras`, `gp_resultados`:** SELECT com `loja_id = minha_loja()`; escrita só com `sou_gerente()`. O vendedor muda o próprio perfil só pela RPC `atualizar_meu_perfil(foto_path, par_equipado, carros_vistos)`.
- **`vendas`:** o gerente faz tudo na loja; o vendedor vê só as próprias. A classificação chega pela view `resultados_mes`, filtrada por `minha_loja()`, só com totais.
- **`colecao`, `fichas_movimentos`, `missoes`, `presentes`:** SELECT do próprio vendedor ou do gerente da loja. Sem INSERT/UPDATE para `authenticated`: só as funções escrevem.
- **Fichas que não podem ser forjadas:** `abrir_pacote(raridade)` (`security definer`) trava o perfil com `for update`, confere o saldo, sorteia um carro que o piloto não tem, grava em `colecao` e `fichas_movimentos` e devolve o carro. `abrir_presente(id)` faz o mesmo; a repetida vira `+preço/2`. Os preços na função são iguais a `PACK_PRICES`. O `lib/economy.ts` passa a servir só para mostrar.

## 3. Login (recomendação)
**E-mail com código de 6 dígitos (OTP) e convite do gerente. Sem senha e sem cadastro aberto.**
- O gerente cadastra o vendedor em `/equipe` (nome, número, e-mail). A server action cria o usuário com a chave secreta (`auth.admin.createUser`) e grava `perfis.user_id`.
- O vendedor abre `/entrar`, digita o e-mail e recebe o código (`signInWithOtp` com `shouldCreateUser: false`). A sessão dura bastante.
- Código é melhor que link mágico no celular: o link costuma abrir em outro navegador.
- Desligar "allow new users to sign up".
- **E-mail:** o envio que vem pronto no Supabase tem limite baixo; ligar um SMTP próprio (Resend, com domínio da Pole).
- **Telefone:** SMS/WhatsApp exige provedor pago. Fica para depois.

## 4. Fotos (Storage) e remove.bg
- Bucket privado `fotos`, caminho `<loja_id>/<vendedor_id>.png`. Leitura pela loja; gravação só do próprio arquivo ou do gerente.
- URLs assinadas geradas em lote no servidor (1 h), no lugar do `useLocalValue(photoKey(...))`.
- `app/api/remove-bg/route.ts`: exige sessão, recorta, sobe no Storage e grava `perfis.foto_path`. Sem chave ou crédito, sobe sem recorte. Limite de 3 trocas por dia.

## 5. Ordem da migração (cada passo deixa o app no ar)
1. **Camada de dados sem banco:** `lib/repo/` com funções assíncronas que ainda leem `lib/data.ts`; os ~35 arquivos passam a usá-la. Nada muda na tela.
2. **Banco criado:** `@supabase/supabase-js` e `@supabase/ssr`, `supabase/migrations/` (tabelas, views, RLS, funções), seed da Loja Demo, tipos gerados e variáveis na Vercel.
3. **Login:** `proxy.ts` (conferir na doc do Next 16), tela `/entrar`, `getMe()` lendo a sessão, `requireGerente()` para Gestão, Regras, Importar e Nova venda. O cookie `pole_eu` fica num modo demo.
4. **Leitura do banco:** `lib/repo/` troca para o Supabase. A loja é resolvida pela sessão fora do cache; a classificação usa `"use cache"` + `cacheTag("loja:"+id)`. Fichas, coleção e missões sem cache.
5. **Escritas do gerente:** server actions com `requireGerente()` e `updateTag`. O encerramento chama a RPC `encerrar_gp`.
6. **Perfil:** foto e carro para Storage e `perfis`; no 1º login, oferecer "trazer do aparelho".
7. **Economia:** saldo, missões, pacotes e presentes vindos das views e RPCs; sai `hooks/use-economy.ts`.
8. **GP automático e limpeza:** tarefa no dia 5 (`pg_cron` ou Cron da Vercel) e remoção de `lib/data.ts`, `lib/storage-keys.ts` e `useLocalValue` do caminho de produção.

## 6. Custos e cotas (conferir os preços do dia)
- **Supabase Free:** 500 MB de banco, 1 GB de arquivos, 50 mil usuários ativos/mês; pausa após 7 dias sem uso; sem backup; limite de projetos grátis por organização.
- **Supabase Pro:** cerca de US$ 25/mês, com backup diário.
- **Vercel Hobby:** não pode uso comercial; cron uma vez por dia. Pro: cerca de US$ 20 por membro/mês.
- **Resend:** grátis até cerca de 3 mil e-mails/mês.
- **remove.bg:** pago por crédito; o limite diário segura o gasto.

## Antes de implementar
- Conferir na doc local do Next 16 (`node_modules/next/dist/docs/`): `proxy.ts`, `updateTag` e `"use cache"` sem cookies.
- A ordem do projeto continua "visual antes do banco" (decisão de 2026-12-07). Este plano fica pronto para quando o dono aprovar.
