import {
  BarChart3,
  CalendarClock,
  ClipboardList,
  CreditCard,
  LayoutGrid,
  Users,
} from "lucide-react";

export const navLinks = [
  { label: "Funcionalidades", href: "#funcionalidades" },
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Painel", href: "#painel" },
  { label: "Perguntas", href: "#perguntas" },
];

export const valueItems = [
  {
    title: "Chega de caderno e planilha",
    text: "Cada carro vira uma ordem de serviço registrada e fácil de consultar.",
  },
  {
    title: "Saiba o que está acontecendo agora",
    text: "Fila, carros em andamento e veículos prontos, num só quadro.",
  },
  {
    title: "Feche o mês sem dor de cabeça",
    text: "Faturamento, ticket médio e serviços mais vendidos sempre à mão.",
  },
];

export const features = [
  {
    title: "Ordens de serviço",
    text: "Abra a ordem em segundos e acompanhe cada carro de aguardando até entregue.",
    Icon: ClipboardList,
  },
  {
    title: "Clientes e veículos",
    text: "Histórico completo de cada cliente, com telefone, placas e visitas anteriores.",
    Icon: Users,
  },
  {
    title: "Painel de operação",
    text: "Veja a fila, os carros em andamento e os prontos para retirada, em tempo real.",
    Icon: LayoutGrid,
  },
  {
    title: "Pagamentos",
    text: "Registre Pix, cartão e dinheiro, controle pendências e faça estornos.",
    Icon: CreditCard,
  },
  {
    title: "Dashboard do mês",
    text: "Faturamento, ticket médio, serviços mais vendidos e fluxo de caixa.",
    Icon: BarChart3,
  },
  {
    title: "Agenda e estoque",
    text: "Agendamentos com confirmação e alerta quando um produto estiver acabando.",
    Icon: CalendarClock,
    soon: true,
  },
];

export const panelHighlights = [
  "Fila, em andamento, prontos e entregues num só lugar",
  "Alertas de atraso, pagamentos pendentes e estoque baixo",
  "Faturamento e tempo médio de atendimento do dia",
];

export const kanbanColumns = [
  {
    title: "Aguardando",
    count: 6,
    cards: [
      {
        vehicle: "Polo",
        plate: "KLM-7B05",
        detail: "Lavagem completa",
        meta: "Espera 18 min",
      },
      {
        vehicle: "Corolla",
        plate: "ABC-1D23",
        detail: "Polimento",
        meta: "Espera 12 min",
      },
    ],
  },
  {
    title: "Em andamento",
    count: 3,
    cards: [
      {
        vehicle: "Onix",
        plate: "QWE-4D21",
        detail: "Lavagem completa",
        progress: "w-3/4",
      },
      {
        vehicle: "Hilux",
        plate: "RJK-9A77",
        detail: "Enceramento técnico",
        progress: "w-1/2",
      },
    ],
  },
  {
    title: "Pronto",
    count: 4,
    cards: [
      {
        vehicle: "Creta",
        plate: "XYZ-8H10",
        detail: "Pronta há 1h05",
      },
      {
        vehicle: "Civic",
        plate: "BRA-2E19",
        detail: "Pronta há 18 min",
      },
    ],
  },
];

export const steps = [
  {
    title: "Cadastre cliente e veículo",
    text: "Nome, telefone e placa. Na próxima visita, é só buscar.",
  },
  {
    title: "Abra a ordem de serviço",
    text: "Escolha os serviços e o valor. O carro entra na fila automaticamente.",
  },
  {
    title: "Acompanhe e receba",
    text: "Mude o status, avise o cliente e registre o pagamento.",
  },
];

export const dashboardHighlights = [
  "Faturamento e ticket médio",
  "Receita por dia e por forma de pagamento",
  "Dias da semana de maior movimento",
];

export const topServices = [
  { name: "Lavagem completa", count: 212, width: "w-full" },
  { name: "Lavagem simples", count: 148, width: "w-[70%]" },
  { name: "Enceramento técnico", count: 76, width: "w-[36%]" },
];

export const faqItems = [
  {
    id: "instalacao",
    question: "Preciso instalar algum programa?",
    answer:
      "Não. O LavaPro funciona direto no navegador, tanto no computador quanto no celular.",
  },
  {
    id: "multiunidade",
    question: "Posso usar com mais de uma unidade?",
    answer:
      "O gerenciamento de múltiplas unidades está previsto para uma próxima etapa (Em breve). Hoje o foco é simplificar a rotina diária de cada lava rápido.",
  },
  {
    id: "equipe",
    question: "Meus funcionários podem usar?",
    answer:
      "O acesso com contas e permissões específicas para a equipe ainda está em planejamento (Em breve).",
  },
  {
    id: "seguranca",
    question: "Meus dados ficam seguros?",
    answer:
      "A aplicação segue boas práticas de segurança e acesso autenticado. Os detalhes completos sobre armazenamento e privacidade serão publicados nos Termos e na Política de Privacidade (Em breve).",
  },
];

export const footerLinks = ["Termos de uso", "Privacidade", "Contato"];
