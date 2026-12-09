# Decisões · Engenharia

A mais nova em cima. Formato: `### 2026-12-10 · Banco limpo para a primeira loja real e acesso escondido do dono
- **Decisão:** produção limpa (saiu o vendedor `teste` e a venda de teste); a loja virou **Lelac Hyundai Pato Branco**; o gerente é o Paulo Henrique (usuário `paulohenrique`, senha provisória passada ao dono no chat, fora do repositório). A conta `master` fica com o dono como "Acesso do dono": é um segundo gerente, sem número, que não corre. Por isso não aparece na corrida, na classificação nem na Equipe (que só lista vendedores).
- **Motivo:** "vou colocar para funcionar esse aplicativo amanhã"; "Deixa um acesso master pra mim que eu consiga ver tudo, mas que ninguém consiga me ver".
- **Cuidado:** o `master` tem os poderes de gerente (lança venda, muda regras, encerra o GP) e também recebe as fichas de chefe de equipe. A foto antiga do `master` ficou no Storage, sem ligação com ninguém.

### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-10 · O acesso `master` vira o do amigo, chefe de equipe
- **Decisão:** o perfil `master` passou a "Paulo Henrique", com `corre = false` (chefe de equipe). Esse vai ser o acesso do amigo, o gerente de verdade.
- **Motivo:** "Sim, e de o nome dele de Paulo Henrique"; "Já vai ser o acesso do meu amigo".
- **O que mudou:** só o banco. Depois, a pedido do dono ("Pode zerar a conta"), saíram os restos dos testes: as fichas (bônus de 3.000 e os pacotes), os 7 carros, as 3 missões e o carro ativo; o presente de boas-vindas voltou a ficar fechado, como numa conta nova. Saldo 0.

### 2026-12-10 · Migration do chefe de equipe aplicada
- **Decisão:** aplicada no Supabase a `20261210200000_chefe_de_equipe.sql` (motivo `equipe` em `fichas_movimentos`; `private.meta_carros`, `private.bonus_equipe` e `private.pagar_bonus_equipe`, sem acesso de fora; `private.saldo` com o ramo do gerente que não corre; `encerrar_gp` paga o bônus antes de gravar o GP). Testada antes no PGlite. Produção não tinha GP encerrado nem venda: nada foi pago na hora.
- **Motivo:** "Pode aplicar!".
- **O que mudou:** o banco; os avisos de segurança seguem os de antes. O acesso de teste do dono ainda está com `corre = true` (continua piloto até alguém desmarcar).

### 2026-12-10 · Recorte da foto igual ao Cancha, com o Space do Cancha por enquanto
- **Decisão:** a foto do piloto passa pelo mesmo recorte do Cancha (Space do HF → remove.bg grátis → MODNet local; MediaPipe no aparelho sem rede). O Space é o do Cancha por enquanto; o endereço fica só em `HF_SPACE_URL`, para trocar depois. Saiu a rota `app/api/remove-bg` e a opção de salvar a foto com fundo.
- **Motivo:** o recorte do Cancha "é perfeito"; "Da pra usar mesma conta por enquanto e depois mudar?"; aprovou: "Pode sim".
- **O que mudou:** `app/eu/_actions/segment-photo.ts`, `lib/photo/`, `models/`, `public/mediapipe/`, `scripts/copy-mediapipe-wasm.mjs`, `.npmrc`, `next.config.ts`, `package.json` (`onnxruntime-node`, `@mediapipe/tasks-vision`, `sharp`). Na Vercel do Pole faltam `HF_SPACE_URL` e `HF_TOKEN` (o dono põe).

### 2026-12-10 · Migration das missões do gerente aplicada
- **Decisão:** aplicada no Supabase a `20261210130000_missoes_do_gerente.sql` (tabela `config_missoes` com RLS de leitura da própria loja, coluna `missoes.fichas` com padrão 20, `salvar_missoes` só do gerente, `minhas_missoes` com `fichas` e só com as missões ligadas, `private.saldo` somando as fichas de cada missão).
- **Motivo:** o dono aprovou a tela e os números ("Ficou perfeito") e liberou: "Pode aplicar".
- **Conferência:** antes, todas as migrations rodaram num Postgres de teste (PGlite) com vendedor barrado, números errados recusados, saldo e desligar conferidos. Depois, as funções novas só executam para `authenticated`; as 3 missões antigas ficaram com 20 fichas; os avisos do Supabase são os mesmos de antes (funções `security definer` chamáveis por quem está logado, que conferem o gerente por dentro).

### 2026-12-09 · O gerente também pode correr (acesso de teste do dono)
- **Decisão:** o acesso `master` do dono é gerente e piloto ao mesmo tempo: carro na corrida (nº 1), vendas, Box, Garagem e carta, além da Gestão. Ganhou o pacote de boas-vindas e 3.000 fichas de bônus para testar.
- **Motivo:** "libera tudo no meu acesso, box, tudo. Como se eu fosse piloto… eu quero testar tudo".
- **O que mudou:** coluna `perfis.corre` (só muda pelo SQL; ninguém consegue se marcar pelo app), migração `20261209200000_gerente_corre.sql`. Fichas dadas à mão usam o motivo `ajuste` e aparecem como "Bônus" no Box.

### 2026-12-09 · Banco ligado no app (Supabase), sem chave secreta
- **Decisão:** o dono mandou fazer tudo sem pedir de novo ("pode já botando tudo no app"). O app passou a ler e gravar no Supabase.
- **Como ficou, e onde desvia do plano:**
  - **Sem chave secreta** no app nem na Vercel: tudo passa por RLS e por funções `SECURITY DEFINER` que conferem `auth.uid()`. As contas são criadas por SQL (`private.criar_conta`, bcrypt) dentro de `criar_vendedor`, chamada pelo gerente logado.
  - Login com e-mail interno `<usuario>@usuarios.pole.app`, que ninguém vê. Desligar = `banned_until` em 2999.
  - Vendedor desligado some da corrida e do histórico (só os ativos entram na carga da loja).
  - Sem as variáveis do Supabase o app abre em **modo demonstração** (dados de `lib/data.ts`, nada salvo).
- **Motivo:** não temos a chave secreta (é do sócio, e não passa pelo chat); assim nenhum segredo fica no servidor.
- **O que mudou:** `supabase/migrations/`, `lib/store.ts`, `lib/supabase/`, `proxy.ts`, `/entrar`, ações em `app/*/_actions/`. Saíram os hooks de `localStorage`. Variáveis públicas na Vercel.

### 2026-12-09 · Login por usuário e senha criados pelo gerente; plano do banco aprovado
- **Decisão:** sem código por e-mail. O gerente cria a conta do vendedor e o app gera uma senha aleatória, mostrada uma vez para ele copiar e mandar (como no Cancha Club). O vendedor pode trocar a senha em Eu; se esquecer, o gerente gera outra. Também aprovados: regra nova vale para o GP aberto e os próximos; venda corrigida ou apagada ajusta as fichas sozinha. Se um dia houver várias lojas ou dado sensível, volta o código por e-mail.
- **Motivo:** "dá pro próprio gerente criar igual é no Cancha… gera uma senha automática que ele copia e cola e manda pro vendedor"; "as outras recomendações pode seguir".
- **Reforço do dono:** todo o controle fica com o gerente: ele cria e desliga os vendedores. E-mail no login só se a loja quiser no futuro, e por conta dela (domínio e e-mail profissional); o dono não usa o e-mail pessoal para o app. Motivo: "por e-mail… a gente teria que ter um e-mail do app também. É um rolo danado".
- **O que mudou:** `docs/plano-banco.md`, seção 3 e decisões. Nada de SMTP.

### 2026-12-09 · O banco começa do zero e só com serviços grátis
- **Decisão:** nada do que está no app hoje vai para o banco. Nomes, vendas, GPs e acessos são exemplo visual. O banco nasce com a loja e a conta do gerente, o amigo do dono, que cadastra os próprios vendedores. Só serviços grátis: Supabase Free, Vercel Hobby, um e-mail grátis para o código de login e a cota grátis do remove.bg. Login por e-mail com código, sem SMS.
- **Motivo:** "tudo que tem ali é só exemplo visual… a gente vai começar do zero"; "os serviços que a gente for utilizar vai ser tudo de graça por enquanto, porque isso não tem fundo para fins de lucro… só tô ajudando ele".
- **O que mudou:** `docs/plano-banco.md` (sem a Loja Demo, sem trazer dados do aparelho, cotas grátis). O projeto do Supabase foi achado pelo conector: `vrcrpqmepavxjmdgyafn`, organização poleapp, `sa-east-1`.

### 2026-12-09 · O Supabase do Pole fica na organização do sócio, em São Paulo
- **Decisão:** o banco do Pole é um projeto na organização **pole-app** do Supabase, que é do amigo do dono. O dono entrou nela como membro. A região é **São Paulo** (`sa-east-1`), porque os vendedores estão no Brasil.
- **Motivo:** "é outro acesso do Supabase, que é o do projeto do meu amigo… o meu acesso eu já usei todos os bancos".
- **O que mudou:** nada no código ainda. O conector do Claude precisa ser autorizado para a organização pole-app, e a mudança só vale em sessão nova. Chave secreta nunca passa pelo chat: na Vercel, ela entra pela integração com o Supabase.

### 2026-12-08 · Organização por setores, subagentes e hook de conferência
- **O que mudou:**
  - `CLAUDE.md` com o mapa dos setores;
  - setores em `.claude/skills/setor-*`;
  - subagentes com modelo fixo em `.claude/agents/`;
  - hook `Stop` (`.claude/hooks/check.sh`), que roda type-check e lint;
  - script `type-check` no `package.json`.
- **Motivo:** o dono pediu a mesma organização do Cancha Club, para a conversa principal orquestrar subagentes e economizar tokens.

### 2026-12-07 · Visual antes do banco
- **Decisão:** o dono quer o visual e a gamificação prontos antes de banco e login.
- **Plano sugerido, não decidido:**
  - estrear no GP de janeiro ou fevereiro;
  - usar Supabase e Vercel, que já estão conectados à sessão.

### 2026-12-07 · Rota do remove.bg (feito no Antigravity)
- **O que faz:** `app/api/remove-bg/route.ts` tira o fundo da foto do piloto.
- **Chave:** a `REMOVE_BG_API_KEY` fica só no servidor.
- **Sem a chave ou sem créditos:** a foto entra sem recorte.
