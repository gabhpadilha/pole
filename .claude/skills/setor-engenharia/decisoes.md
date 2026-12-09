# Decisões · Engenharia

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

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
