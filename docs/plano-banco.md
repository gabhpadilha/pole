# Plano do banco do Pole no Supabase

**Situação:** aprovado pelo dono em 2026-12-09. Nada foi criado no banco ainda.
Projeto `vrcrpqmepavxjmdgyafn` na organização **poleapp**, região **sa-east-1** (São Paulo), plano grátis. Visto pelo conector em 2026-12-09.

**Começa do zero (dono, 2026-12-09):** tudo o que está no app hoje (nomes, vendas, GPs, acessos) é exemplo visual. O banco nasce vazio, só com a loja e a conta do gerente (o amigo do dono). Ele cadastra os vendedores dele.
**Só serviços grátis:** o Pole não tem fins lucrativos; o dono ajuda o amigo sem receber.

## Resumo para o dono
- Cada loja fica separada no banco. O gerente lança vendas, muda as regras, cadastra vendedores e encerra o GP. O vendedor entra pelo celular com o usuário e a senha que o gerente criou para ele.
- As fichas são contadas no servidor e o celular só mostra o saldo. Pacote só abre no servidor, então ninguém inventa fichas nem carros.
- A migração vai em 8 passos pequenos, e o app continua funcionando depois de cada um. Os dados de exemplo não vão para o banco.

## Decisões do dono
Todas decididas em 2026-12-09:
- **Login:** usuário e senha criados pelo gerente (seção 3). Sem e-mail e sem SMS.
- **Só planos grátis.**
- **Regra nova** vale para o GP aberto e os próximos; GP encerrado fica como estava.
- **Venda corrigida ou apagada** ajusta as fichas sozinha. O saldo pode ficar negativo até a próxima venda; o Box mostra 0.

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
| `presentes` | id, vendedor_id, tipo (boas-vindas/podio), raridade, ref, aberto_em | Criados no encerramento, pela faixa da posição (`regras_economia`) |
| `regras_economia` | loja_id, vale_desde, settings (fichas das vendas e prêmios do GP) | pk(loja_id, vale_desde). Salva por `salvar_economia`; cada mês usa a última até ele |

**O que é calculado e onde:**
- **Views:** `resultados_mes` (substitui `getResults`), `progresso_missoes` (missão contra as vendas reais da semana), `saldo_fichas` (fichas das vendas dos GPs encerrados + 20 por missão + `fichas_movimentos`).
- **No app:** nota do mês, nota geral, classificação, desempate, tiers e insígnias, com `lib/score.ts` e `lib/standings.ts`. A conta fica num lugar só.
- **No encerramento:** as notas são gravadas em `gp_resultados` e o passado não é recalculado.
- **Missões:** `missoes_da_semana()` cria as 3 na primeira abertura da semana, sem agendador.

## 2. Quem vê o quê (RLS, técnico)
- Funções `security definer stable`: `minha_loja()`, `meu_perfil()`, `sou_gerente()`, lidas de `perfis` por `auth.uid()`.
- **`lojas`, `perfis`, `gps`, `regras`, `gp_resultados`:** SELECT com `loja_id = minha_loja()`; escrita só com `sou_gerente()`. O vendedor muda o próprio perfil só pela RPC `atualizar_meu_perfil(foto_path, par_equipado, carros_vistos)`.
- **`vendas`:** o gerente faz tudo na loja; o vendedor vê só as próprias. A classificação chega pela view `resultados_mes`, filtrada por `minha_loja()`, só com totais.
- **`colecao`, `fichas_movimentos`, `missoes`, `presentes`:** SELECT do próprio vendedor ou do gerente da loja. Sem INSERT/UPDATE para `authenticated`: só as funções escrevem.
- **Fichas que não podem ser forjadas:** `abrir_pacote(raridade)` (`security definer`) trava o perfil com `for update`, confere o saldo, sorteia um carro que o piloto não tem, grava em `colecao` e `fichas_movimentos` e devolve o carro. `abrir_presente(id)` faz o mesmo; a repetida vira `+preço/2`. Os preços na função são iguais a `PACK_PRICES`. O `lib/economy.ts` passa a servir só para mostrar.

## 3. Login (decidido em 2026-12-09)
**Usuário e senha criados pelo gerente, como no Cancha Club. Sem e-mail de código e sem cadastro aberto.**
- O gerente cadastra o vendedor em `/equipe` (nome, número e um usuário, por exemplo `ana`). A server action cria a conta com a chave secreta (`auth.admin.createUser`, e-mail interno `<usuario>@<loja>.pole.app` já confirmado, nunca usado para enviar nada) e grava `perfis.user_id`.
- O app gera uma senha aleatória de 10 caracteres, sem letras que confundem (0/O, 1/l), e mostra **uma vez só**, com o botão "Copiar". O gerente manda para o vendedor.
- O vendedor entra em `/entrar` com usuário e senha (`signInWithPassword`). A sessão dura bastante.
- Em **Eu**, o vendedor pode trocar a senha. Se esquecer, o gerente gera uma nova na tela da equipe (não há recuperação por e-mail).
- O gerente pode desativar um vendedor que saiu: a conta é bloqueada (`ban_duration`) e o histórico fica.
- Desligar "allow new users to sign up" e a confirmação de e-mail no Supabase. Supabase já limita tentativas de login.
- A conta do gerente (o amigo) é criada por nós no lançamento, do mesmo jeito. Se o gerente sair da loja, nós desligamos a conta dele e criamos a do novo gerente; o gerente não cria nem desliga outro gerente.
- **E-mail no futuro:** só se a loja pedir, e pago por ela (domínio e e-mail profissional). Nunca o e-mail pessoal do dono.
- **Por que é seguro o bastante agora:** a loja é uma só, quem usa é a equipe e o dado é de vendas, não de pagamento. O ponto fraco é a senha passar pelo WhatsApp; por isso ela é aleatória, aparece uma vez e o vendedor pode trocar. Se um dia tiver várias lojas ou dados sensíveis, volta o código por e-mail.

## 4. Fotos (Storage) e remove.bg
- Bucket privado `fotos`, caminho `<loja_id>/<vendedor_id>.png`. Leitura pela loja; gravação só do próprio arquivo ou do gerente.
- URLs assinadas geradas em lote no servidor (1 h), no lugar do `useLocalValue(photoKey(...))`.
- Recorte: `app/eu/_actions/segment-photo.ts` (igual ao Cancha desde 2026-12-10); `savePhoto` sobe no Storage e grava `perfis.foto_path`.

## 5. Ordem da migração (cada passo deixa o app no ar)
1. **Camada de dados sem banco:** `lib/repo/` com funções assíncronas que ainda leem `lib/data.ts`; os ~35 arquivos passam a usá-la. Nada muda na tela.
2. **Banco criado:** `@supabase/supabase-js` e `@supabase/ssr`, `supabase/migrations/` (tabelas, views, RLS, funções), a loja e a conta do gerente criadas vazias, tipos gerados e variáveis na Vercel.
3. **Login:** `proxy.ts` (conferir na doc do Next 16), tela `/entrar`, `getMe()` lendo a sessão, `requireGerente()` para Gestão, Regras, Importar e Nova venda. O cookie `pole_eu` fica num modo demo.
4. **Leitura do banco:** `lib/repo/` troca para o Supabase. A loja é resolvida pela sessão fora do cache; a classificação usa `"use cache"` + `cacheTag("loja:"+id)`. Fichas, coleção e missões sem cache.
5. **Escritas do gerente:** server actions com `requireGerente()` e `updateTag`. O encerramento chama a RPC `encerrar_gp`.
6. **Perfil:** foto e carro para Storage e `perfis`. O que está salvo no aparelho é exemplo e é descartado.
7. **Economia:** saldo, missões, pacotes e presentes vindos das views e RPCs; sai `hooks/use-economy.ts`.
8. **GP automático e limpeza:** tarefa no dia 5 (`pg_cron` ou Cron da Vercel) e remoção de `lib/data.ts`, `lib/storage-keys.ts` e `useLocalValue` do caminho de produção.

## 6. Cotas grátis (conferir na página de cada serviço)
- **Supabase Free:** 500 MB de banco e 1 GB de arquivos. Pausa depois de 7 dias sem uso, o que não deve acontecer com a loja usando todo dia. Não tem backup automático: exportar o banco de vez em quando.
- **Vercel Hobby:** serve para projeto sem fins lucrativos. A tarefa agendada roda no máximo uma vez por dia, o que basta para o encerramento do GP.
- **remove.bg:** só a cota grátis do mês. Quando acaba, a foto entra sem recorte.

## Antes de implementar
- Conferir na doc local do Next 16 (`node_modules/next/dist/docs/`): `proxy.ts`, `updateTag` e `"use cache"` sem cookies.
- A ordem do projeto continua "visual antes do banco" (decisão de 2026-12-07). Este plano fica pronto para quando o dono aprovar.

## Como ficou (2026-12-09)

Feito e testado contra o banco. Desvios do plano:
- **Sem chave secreta.** As contas são criadas por SQL dentro de funções `SECURITY DEFINER` que conferem se quem chama é o gerente. Nada de segredo no servidor.
- **Vendedor desligado** some da corrida e do histórico; os dados dele ficam no banco.
- **Missões** são calculadas na hora a partir das vendas da semana, sem tarefa agendada.
- Detalhes: `.claude/skills/setor-engenharia/conhecimento.md`.
