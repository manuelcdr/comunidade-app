# Rotas

Cada arquivo `.tsx` daqui é um endereço do app: `index.tsx` é `/`, `comunidade.index.tsx` é
`/comunidade`, `comunidade.pessoas.index.tsx` é
`/comunidade/pessoas`, e `$grupo` no nome é a parte que muda. Uma rota só diz o título da página e qual tela de `src/features` ela mostra.

- `comunidade.tsx` envolve todas as da Comunidade. As que mostram `null` abrem em gaveta, em
  `CommunityArea`.
- Cada recurso tem duas rotas: `/links`, quando está no menu de baixo, e `/comunidade/links`, quando é
  aberto pela Comunidade. Veja “Um recurso novo com tela própria” em `docs/arquitetura.md`.
- O que aparece em volta de todas as páginas fica em `src/features/shell/App.tsx`.
- Uma rota nova sem parte que muda também precisa entrar em `pages`, no `vite.config.ts`, para existir
  na prévia. As que têm (a de um grupo, a de uma pessoa) abrem por `404.html`, criado junto.
- `src/routeTree.gen.ts` é gerado sozinho: não edite.
