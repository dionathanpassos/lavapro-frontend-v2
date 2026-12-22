# LavaPro

Base inicial em React e JavaScript. Requer Node 22.12+ e npm. Instale com `npm ci` e inicie com `npm run dev`. Para configurar uma API, copie .env.example para .env.local e defina VITE_API_URL. Sem valor, as chamadas usam a origem atual. Nunca coloque segredos no frontend.

A página inicial apresenta a marca e os acessos. /login e /register são rotas reservadas, sem coleta de dados ou autenticação. Ainda não há contrato de API integrado.

## Organização

- src/app reúne provedores e rotas. src/components contém a interface compartilhada. Com useFeedback, aguarde confirmRemoval antes de excluir e use toast para informar o resultado.
- Em src/features/<nome>, componentes usam hooks da feature. Os hooks usam funções de API da feature, que importam http de src/lib/http.js. Passe signal para cancelar consultas. Documente hooks e funções de API com JSDoc.
- Armazene centavos inteiros e telefones sem máscara. Use src/lib/format.js para exibição. Cores ficam em src/styles/tokens.css. Consulte docs/visual-identity.md.

## Dependências e finalidade

- React e React DOM renderizam a interface. React Router DOM cuida da navegação. TanStack React Query centraliza cache e estado das consultas.
- React Hook Form, Zod e @hookform/resolvers estão instalados para os próximos formulários e a validação por esquema.
- Lucide React fornece os ícones. Fontsource Variable Manrope serve a fonte localmente.
- Vite e o plugin React executam o ambiente de desenvolvimento e a compilação. Tailwind, PostCSS e Autoprefixer geram os estilos e prefixos.
- ESLint, @eslint/js, globals e os plugins react e react-hooks verificam JavaScript, JSX e hooks. Prettier confere a formatação. Os testes usam o executor nativo do Node.

## Verificações

Execute `npm run lint`, `npm run format:check`, `npm test` e `npm run build`. Confira desktop e celular. O servidor que hospedar dist deve redirecionar as rotas do frontend para index.html.
