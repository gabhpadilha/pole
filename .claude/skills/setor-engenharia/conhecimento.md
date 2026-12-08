# Conhecimento · Engenharia

O que vale hoje, conferido no código em 2026-12-08. Decisões com data ficam em `decisoes.md`.

## Stack (`package.json`)
- Next.js 16.4.6 (App Router, Turbopack), React 19.3.0, TypeScript ^5 com `strict` (`tsconfig.json`), Tailwind CSS 4.3.3, Lucide ^1.87.0.
- Dev: `@tailwindcss/turbopack` 4.3.3, ESLint ^9 com `eslint-config-next` 16.4.6.
- Sem banco, sem login, sem shadcn. Nenhuma dependência de Supabase ou Vercel no `package.json`.
- Alias `@/*` aponta para a raiz. Tokens de design no bloco `@theme` de `app/globals.css`; não existe `tailwind.config.ts`.
- `AGENTS.md`: a doc do Next instalado está em `node_modules/next/dist/docs/`; ler antes de escrever código Next.

## Next 16 em uso
- `next.config.ts`: `cacheComponents: true` e `partialPrefetching: true`.
- Quem lê `cookies()` ou `params` precisa de `<Suspense>` acima (usado em `app/page.tsx`, `app/eu/page.tsx`, `app/garagem/page.tsx`, `app/vendedores/[id]/page.tsx`, `app/historico/[month]/page.tsx`).
- Tipo global `PageProps` vem do typegen. Em clone limpo ou sem `.next`, rode `npx next typegen` antes do `tsc`.
- Tailwind sem PostCSS: `turbopack.rules["*.css"]` com o loader `@tailwindcss/turbopack`. Não há `postcss.config`. Não adicionar PostCSS nem usar `--webpack`.
- Redirects temporários (`permanent: false`) em `next.config.ts`: `/pilotos` para `/gp`, `/objetivos` para `/garagem`, `/vendedores/:id/garagem` para `/vendedores/:id`.

## Estrutura
- `app/`: rotas `/`, `gp`, `historico`, `garagem`, `eu`, `vendedores/[id]`, `gestao`, `nova-venda`, `importar`, `regras`, `equipe`, `como-funciona`, `api/remove-bg`. Cada rota com `page.tsx` e, se preciso, `_components/` e `_actions/`.
- `components/` (usados em mais de uma rota), `lib/` (nota, tiers, garagem, classificação, CSV), `hooks/` (o que é salvo no aparelho).
- Server Components por padrão; `'use client'` só nas folhas. Telas: `README.md`.

## Origem dos dados hoje
- `lib/data.ts`: dados fictícios. `DEALERSHIP_NAME = "Concessionária Exemplo"`, 8 vendedores em `sellers`, `months` de 2026-06 a 2026-12, `CURRENT_MONTH` é o último.
- `DEMO_TODAY = new Date(2026, 11, 18)`: o "hoje" é fixo em 18/12/2026.
- Constantes do circuito: `LAP_SQUARES = 20`, `ACCESSORIES_PER_SQUARE = 1000`.

## O que fica no aparelho
- localStorage via `lib/storage-keys.ts` (prefixo `pole:`): `pole:regras`, `pole:foto:<id>`, `pole:carro:<id>`, `pole:vistos:<id>`, `pole:gp-encerrado:<mês>`, `pole:cor:<id>`.
- `hooks/use-local-value.ts`: `useLocalValue` (useSyncExternalStore; no servidor e no 1º desenho devolve `null`) e `writeLocalValue`. Outros hooks: `use-score-settings`, `use-garage`, `use-driver-livery`.
- Cookie `pole_eu` (`lib/me.ts`): quem é você. Gravado por `app/eu/_actions/choose-driver.ts` (`httpOnly`, `sameSite: lax`, 1 ano), apagado por `forgetDriver`. Lido em `lib/current-seller.ts` (`getMe`).
- Nada disso vale entre aparelhos nem para o gerente ver o time: é só protótipo.

## Rota `app/api/remove-bg/route.ts`
- POST multipart (campo `image`), máx. 10 MB, só `image/*`; chama a API do remove.bg e devolve PNG.
- Usa a variável `REMOVE_BG_API_KEY` (só no servidor). Sem ela, responde 503 `MISSING_KEY`. Não há arquivo `.env*` no repositório.
- Fallback: `components/profile/photo-picker.tsx` salva a foto sem recorte e avisa o motivo. 402 vira "acabaram os créditos"; 403, chave inválida.

## Comandos
- `npm run dev` (porta 3000), `npm run build`, `npm run lint`, `npm run type-check` (`tsc --noEmit`). Produção local: `npm run build` e `npx next start -p 3100`.
- Stop hook (`.claude/settings.json` chama `.claude/hooks/check.sh`, timeout 180 s): no fim do turno roda type-check e lint se houve mudança em `app`, `components`, `lib`, `hooks` ou arquivos ts/tsx/css/mjs. Falha devolve exit 2. Roda `npx next typegen` se faltar `.next/types`. Sai sem fazer nada se `stop_hook_active` ou sem `node_modules`.

## Planejado, não construído
- Supabase (banco), login, deploy na Vercel; fichas, missões da semana, pacotes e calendário de edições (`docs/plano-gamificacao.md`; nada disso existe em `app/`, `lib/` ou `components/`).
- Tarefas agendadas no servidor: missões toda segunda e encerramento automático do GP no dia 5.

## Pendências
- Hoje o encerramento do GP é manual e fica no aparelho (`pole:gp-encerrado:`); o plano manda encerrar sozinho no dia 5, e exigirá banco e agendador.
- `app/equipe/_components/team-list.tsx:105` lê `pole:cor:` direto do `localStorage`, sem usar `liveryKey` de `lib/storage-keys.ts`.
- `CLAUDE.md` diz que Supabase e Vercel estão conectados à sessão, mas o app não usa nenhum; definir esquema, auth e RLS antes de migrar.
- Definir de onde vêm os dados reais (lançamento manual e/ou importação de planilha) e o que acontece com os dados salvos no aparelho.
- Sem testes automatizados; só type-check, lint e build.
