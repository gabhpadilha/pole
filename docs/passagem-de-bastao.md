# Passagem de bastão: conversa na nuvem → agente no PC (2026-12-06)

Resumo de tudo o que foi feito e decidido na conversa "Gamificação de vendas veicular" (sessão na nuvem, iniciada pelo celular), para o agente que agora trabalha no PC do dono continuar de onde parou. Leia junto com o `CLAUDE.md` (regras e jeito de trabalhar) e o `docs/criterios-novos.md` (decisões com data).

## Onde está o código

- Repositório: `gabhpadilha/pole`. Produção: https://pole-green.vercel.app (a Vercel publica a `main`).
- Branch de trabalho: `claude/prototipo-inicial`.
- **A `main` está um commit atrás:** o último commit da branch (`add CLAUDE.md, MCP config, reviewed skills and PC setup guide`) traz o `CLAUDE.md`, o `.mcp.json`, as skills, o `.env.example`, o `docs/ambiente.md` e este arquivo. O dono ainda não deu o ok para subir esse commit na `main`. Até ele dar, trabalhe a partir da branch: `git fetch origin claude/prototipo-inicial && git checkout claude/prototipo-inicial`.
- Vercel: time `team_wjcF6HlXdidCDg0Ymx7Zhs9r`, projeto `prj_vFl8w2YwECrQy6AjwPdVshohkAAi` (`pole`).

## O que é o Pole

Gamificação das vendas de uma concessionária, com dados fictícios por enquanto. É uma demonstração para o amigo do dono, que vai ser sócio. É projeto separado do Cancha Club (repositório `peladapp`), mas copia de lá o que deu certo. Nunca mexa no Cancha por causa do Pole.

## Linha do tempo do que foi feito (tudo na `main`, menos o último item)

1. **Ticket médio do carro (TKT)** passou a contar na nota: vender 8 Creta pesa mais que 8 HB20. A carta mostra 3 pilares: Carros, Acessórios e F&I.
2. **Duas notas:**
   - **nota do mês:** a média com pesos das estatísticas do mês; ordena o GP e dá pódio e vitória;
   - **nota geral:** a média das notas do mês de todos os GPs fechados; fica na carta e não zera.
   - Um sistema de pontos na corrida foi testado e **rejeitado** por confundir.
3. **Demonstrativo do cálculo da nota:** um botão no perfil do vendedor abre um modal.
   - No topo, a nota geral, simples e sem fórmula.
   - Embaixo, a lista dos GPs no estilo Cancha ("GP de Novembro de 2026", nota). Cada linha abre a composição: pilares, cada estatística com o que fez, meta, recorde e peso, e a conta do mês.
   - O botão de fechar diz "Fechar".
4. **Refino de UI e textos** com as skills `emil-design-eng` e `copywriting`:
   - leve encolhida ao tocar em botões;
   - entrada suave dos modais;
   - textos mais diretos.
5. **Repetições removidas no app inteiro:**
   - ao lado da carta, só o que ela não mostra;
   - Resumo sem o radar, os destaques e a constância;
   - Vendas sem vitórias e pódios repetidos e sem a "Volta mais rápida";
   - Histórico só com a tabela;
   - Conquistas só com os carros conquistados (o que falta fica em Objetivos);
   - descrição das insígnias sem repetir o nome;
   - Eu sem link duplicado e sem o destaque repetido do carro em uso.
6. **Barra de baixo com 4 itens:** Início · GP · Eu · Gestão.
   - Embaixo da carta (Início e Eu): **Estatísticas · Conquistas · Objetivos**.
   - A aba "Garagem" do perfil virou "Conquistas", e a rota `/carreira` saiu.
7. **Encerrar o GP**, em Gestão → Encerrar o GP:
   - O GP é o mês do calendário e começa sozinho.
   - O que passou espera o gerente encerrar; até lá, venda com data desse mês ainda entra nele. A data da venda avisa em qual GP ela entra e recusa GP já encerrado ou data no futuro.
   - Ao encerrar, a revelação em tela cheia mostra P3, P2, o vencedor e, por fim, a classificação completa, com o P4 para baixo aparecendo em cascata.
   - No protótipo, o encerramento fica salvo só no aparelho.
8. **Ordem do GP com casa decimal:** a nota do mês ordena com uma casa (79,2 na frente de 79,1). A casa decimal aparece no Placar, na classificação, no pódio, na revelação e no Início. A carta continua com a nota inteira. Com isso, novembro passou a ter Rafael em P2 e Marcos em P3.
9. **(Só na branch)** Ambiente para o PC: `CLAUDE.md`, `.mcp.json` (Supabase só leitura, Vercel e Context7), skills já revisadas no Cancha com a lista em `skills-lock.json`, `.env.example` e `docs/ambiente.md`. Também saíram do Git três prints de prévia, e prints na raiz agora são ignorados.

## Supabase: decidido, ainda não feito

- O plano grátis permite 2 projetos ativos por pessoa, e o dono já usa os dois (Cancha e `vitrine-guaratuba`, que não podem ser pausados).
- **O projeto do Pole fica na conta do sócio.** O sócio cria a conta e a organização "Pole" com o projeto `pole` na região São Paulo, e convida o dono com o papel **Developer**.
- Quando o dono passar o **Project ref**:
  - prender o MCP do Supabase no projeto (`&project_ref=<ref>` no `.mcp.json`);
  - `npx supabase link --project-ref <ref>`;
  - montar o `.env.local` a partir do `.env.example`, com as chaves copiadas pelo dono, sem passar pelo chat;
  - pôr as mesmas variáveis na Vercel.
- Até lá, **nada de banco**: a conta do dono enxerga o Cancha. Nunca rode comandos nos projetos do Cancha (`kmpdmbowtkzxmsanddio`) nem no `vitrine-guaratuba`.
- Primeira tarefa depois: desenhar o banco junto com o dono (lojas, vendedores, vendas, GPs, regras, conquistas), com RLS e com dry-run e ok antes de cada migration.

## Perguntas em aberto para o dono

1. Subir na `main` o commit do ambiente (item 9)?
2. Atualizar a seção da nota no documento do amigo? É um Claude Doc: nó `3bd49e7b-4d94`, contêiner (project) `991b77c3-5507-4c61-b34a-8d9fa0e43930`, última revisão 10. Ele ainda descreve a regra antiga e deveria passar a ter nota do mês com casa decimal, nota geral na carta e encerramento do GP pelo gerente.

## Limitação conhecida

A corrida do GP e o histórico usam as regras padrão. As regras mudadas em Regras ficam no aparelho e só valem para a carta e o demonstrativo. Quando o banco chegar, as regras vão para o banco e valem em tudo.

## Ideias para depois (não começar sem o dono pedir)

- pontuar carro encalhado;
- troca do seminovo (pontua só se o carro entrou pela avaliação ou menos);
- aba Academia;
- escadas de carros por marca;
- artes do Gemini para cartas, carros e troféus;
- tirar o fundo da foto do vendedor;
- refazer o visual de Importar e Histórico;
- empate redondo: decidido que a ordem sai das casas decimais, já feito.
