# LavaPro — identidade visual da nova plataforma

## Conceito

Criar uma identidade própria para a nova plataforma LavaPro, começando do zero. As capturas recebidas servem apenas como referência de qualidade e contexto de uso; não copiar layout, paleta ou componentes do produto anterior. A marca deve parecer uma ferramenta confiável e atual para operações de lava-rápido: precisa, acolhedora e eficiente, sem clichês de SaaS genérico.

## Tokens

Definir as cores em `tokens.css` e consumi-las em Tailwind por nomes semânticos. Não usar hex ou classes de cor arbitrárias nos componentes.

| Token                    | Valor     | Aplicação                              |
| ------------------------ | --------- | -------------------------------------- |
| `--color-canvas`         | `#F3F2EE` | Fundo principal quente e neutro        |
| `--color-surface`        | `#FFFFFF` | Cards e formulários                    |
| `--color-sidebar`        | `#1B2429` | Navegação lateral                      |
| `--color-sidebar-active` | `#28343A` | Fundo do item ativo                    |
| `--color-primary`        | `#B4520F` | CTA principal, sempre com texto branco |
| `--color-accent`         | `#E8742C` | Foco, realce e pequenos detalhes       |
| `--color-text`           | `#1B2B33` | Texto principal                        |
| `--color-heading`        | `#14323D` | Títulos                                |
| `--color-muted`          | `#5F7077` | Texto secundário                       |
| `--color-border`         | `#DEDCD5` | Bordas e divisórias                    |
| `--color-success`        | `#16734A` | Sucesso                                |
| `--color-danger`         | `#B42318` | Erro e ação destrutiva                 |

## Tipografia e componentes

- Manrope com fallback sans-serif. Títulos 700–800, texto e controles 400–600.
- Escala: 12px metadados, 14px controles, 16px corpo, 24–32px títulos de tela.
- Espaçamento em múltiplos de 4px; usar áreas de respiro generosas e alinhamento consistente.
- Cards com raio 14px; botões e campos com raio 10px e altura mínima 44px. Bordas finas; sombra apenas para separar elementos elevados, como modal.
- CTA primário sólido; secundário em superfície clara com borda; foco visível com contorno de destaque. Contraste WCAG AA.

## Direção da landing institucional

- Cabeçalho com marca, navegação institucional curta e ações “Entrar” e “Criar conta”. No mobile, menu compacto e acesso evidente às duas ações.
- Hero editorial com título orientado ao benefício de organizar a operação do lava-rápido, texto breve e um CTA principal. Composição assimétrica, alinhada à esquerda; usar imagem real do produto quando disponível, sem fabricar funcionalidades.
- Seções seguintes apresentam o produto e seus benefícios confirmados em blocos de tamanhos variados, com alternância de texto e imagem. Fechar com CTA de cadastro e rodapé enxuto.
- Desktop (1440px): container até cerca de 1200px, hero em duas áreas, conteúdo com espaço amplo e hierarquia clara.
- Mobile (360px): uma coluna, título legível, CTA confortável e imagem abaixo do texto; margens de 20px, sem overflow horizontal.
- Não incluir estatísticas, depoimentos, logos de clientes, planos ou integrações sem dados confirmados.

## Uso nas telas

Login e cadastro devem herdar os tokens e a tipografia, com formulário em superfície clara, labels persistentes, campos de 44px e CTA principal. A sidebar e os módulos internos devem seguir a nova identidade, mas a landing não precisa reproduzir a navegação autenticada.

## Referências e lacunas

As imagens em `/data/OpenBot/Shared/Transfers/ec1991fd-6445-4532-a36a-a0bf5d190968/` (clientes-novo-lavapro.png, clientes-lista-lavapro.png e screenshot do dashboard) são referências de contexto/qualidade apenas. O sistema visual acima é a proposta nova e independente. Não há conteúdo de produto confirmado para números, clientes, depoimentos, planos ou funcionalidades além dos requisitos já descritos.
