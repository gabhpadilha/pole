# Montar o Pole no PC

Passo a passo para trabalhar no Pole no seu computador, como no Cancha: VS Code + WSL (Ubuntu), Node 20 via nvm e Claude Code. Os passos 1 a 4 você faz uma vez só. O passo 5 depende do seu sócio.

## 1. Clonar e rodar

No terminal do WSL, na pasta onde ficam os projetos (ex.: `~/projetoFut`):

```bash
git clone https://github.com/gabhpadilha/pole.git
cd pole
npm install
npx next typegen
npm run dev
```

Abra http://localhost:3000. Deve aparecer o protótipo igual ao do ar.

## 2. Abrir no VS Code com o Claude Code

```bash
code .
```

No terminal do VS Code (ainda no WSL), rode `claude`. Ele lê o `CLAUDE.md` sozinho. As skills já vêm no repositório (`.claude/skills/`), não precisa instalar nada.

## 3. Entrar nos MCPs

O `.mcp.json` já traz três: **Supabase**, **Vercel** e **Context7**. Dentro do Claude Code, rode `/mcp`, escolha cada um e faça o login no navegador:

- **Vercel:** entre com a sua conta (a do projeto `pole`).
- **Supabase:** entre com a sua conta. Ele está em só leitura de propósito.
- **Context7:** não pede login.

Cuidado com o Supabase: a sua conta também enxerga o Cancha. Até o passo 5 terminar, não peça nada de banco ao Claude neste projeto.

## 4. Supabase CLI

O CLI entra no `package.json` quando começarmos o banco. Depois disso:

```bash
npx supabase login
```

O token fica salvo no WSL, como no Cancha.

## 5. Conta do Supabase do sócio

O plano grátis deixa 2 projetos ativos por pessoa e você já usa os dois, então o projeto do Pole fica na conta dele.

**O que ele faz:**
1. Cria uma conta grátis em https://supabase.com com o e-mail dele.
2. Cria a organização "Pole" (plano Free) e, dentro dela, o projeto `pole`. Região: **South America (São Paulo)**, perto das lojas. Ele guarda a senha do banco num gerenciador de senhas; não manda por WhatsApp.
3. Em Organization → Team, convida você com o papel **Developer**. Com Developer, o projeto não conta no seu limite de 2.

**O que você faz depois:**
1. Aceita o convite pelo e-mail.
2. Manda para o Claude só o **Project ref** (aparece na URL do painel: `supabase.com/dashboard/project/<ref>`). Não é segredo.
3. O Claude:
   - prende o MCP do Supabase nesse projeto (`&project_ref=<ref>` no `.mcp.json`), para ele nunca enxergar o Cancha;
   - linka o CLI (`npx supabase link --project-ref <ref>`);
   - monta o `.env.local` a partir do `.env.example`. As chaves você mesmo copia do painel (Project Settings → API); elas nunca passam pelo chat.
4. Na Vercel, as mesmas variáveis entram no projeto `pole` (Settings → Environment Variables). Em Settings → Functions, se o plano grátis deixar, escolha a região São Paulo (`gru1`), para o servidor ficar perto do banco.

## 6. Primeira tarefa no banco

Com tudo ligado, começamos desenhando juntos o banco: lojas, vendedores, vendas, GPs, regras e conquistas. Cada tabela nasce com RLS e cada migration passa pelo dry-run e pelo seu ok antes de ir para o banco.
