# LavaPro — padrões obrigatórios

- Usar React, JavaScript, Vite, Tailwind, React Router, TanStack Query e React Hook Form com Zod.
- Organizar funcionalidades em src/features/<nome>.
- Componentes não chamam API; hooks da feature usam funções de API com cliente HTTP único em src/lib/.
- Definir todas as cores em tokens.css e consumir tokens sem hex ou classes de cor arbitrárias nos componentes.
- Toda tela de dados deve apresentar carregamento, vazio e erro.
- Confirmar ações destrutivas e apresentar feedback com toast.
- Entregar e validar desktop e mobile.
- Documentar hooks e funções de API com JSDoc.
- Representar dinheiro em centavos e telefone somente com dígitos; formatar apenas para exibição com src/lib/format.
- Justificar cada dependência nova.
- Antes de concluir, executar lint, format:check, testes e build; todos devem passar.
- Não inventar endpoints nem modificar contratos do backend sem autorização.
- As imagens recebidas são referências; Sophia define a identidade visual.
