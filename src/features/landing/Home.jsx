import {
  ArrowRight,
  ArrowUp,
  Armchair,
  ChevronDown,
  Droplets,
  KeyRound,
  RectangleHorizontal,
} from "lucide-react";
import { Link } from "react-router-dom";

function WashBay() {
  return (
    <svg
      viewBox="0 0 480 380"
      aria-hidden="true"
      className="w-full rounded-card bg-heading text-surface"
    >
      <circle cx="240" cy="192" r="151" className="fill-sidebar-active" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M58 315V85Q58 62 81 62H399Q422 62 422 85V315" opacity=".28" />
        <path d="M113 315V240Q113 217 141 203L166 152Q172 138 193 138H287Q308 138 314 152L339 203Q367 217 367 240V315M142 204H338M113 281H367M163 281V315M317 281V315" />
        <path
          d="M134 231L177 239M346 231L303 239M211 254H269"
          className="stroke-accent"
          strokeWidth="10"
        />
        <path
          d="M135 87L111 122M178 87L161 112M240 87V112M302 87L319 112M345 87L369 122"
          strokeDasharray="5 12"
        />
        <path
          d="M84 168Q104 168 104 146Q104 168 124 168Q104 168 104 190Q104 168 84 168ZM337 55Q365 55 365 24Q365 55 393 55Q365 55 365 86Q365 55 337 55Z"
          className="fill-accent stroke-accent"
        />
        <path
          d="M0 328Q40 328 70 319T150 328T230 328T310 328T390 328T480 328"
          className="stroke-accent"
          strokeWidth="3"
        />
      </g>
    </svg>
  );
}
const sections = [
  ["O desafio", "#desafio"],
  ["Como funciona", "#rotina"],
  ["Dúvidas", "#duvidas"],
];

const steps = [
  {
    title: "Na chegada, confirme o pedido",
    text: "O cliente do segundo carro pede lavagem externa e aspiração. No balcão, a equipe confere a placa e repete os dois serviços para o cliente confirmar.",
    detail: "Placa",
    Icon: RectangleHorizontal,
  },
  {
    title: "No box, confira o que falta",
    text: "A lavagem externa terminou. Antes de liberar o carro, quem assume o serviço confere a placa e vê que ainda falta aspirar os bancos.",
    detail: "Banco",
    Icon: Armchair,
  },
  {
    title: "Na entrega, revise o combinado",
    text: "Com os bancos aspirados, a equipe confere o exterior e o interior. Agora o balcão pode responder ao cliente com precisão. ‘A lavagem e a aspiração estão prontas. Pode retirar o carro.’",
    detail: "Chave",
    Icon: KeyRound,
  },
];

const questions = [
  [
    "Para quem é o LavaPro?",
    "Para quem administra o lava-rápido, recebe os veículos ou trabalha no box e precisa saber o que cada cliente pediu.",
  ],
  [
    "Como a proposta ajuda na troca de equipe?",
    "A ideia é que a próxima pessoa consiga conferir o pedido pelo veículo, mesmo quando quem recebeu o cliente já encerrou o turno.",
  ],
  [
    "Já posso usar o LavaPro?",
    "Ainda estamos preparando o acesso. As páginas Entrar e Criar conta estão em desenvolvimento.",
  ],
];

const container = "mx-auto w-full max-w-[1240px] px-5";
const sectionHeading =
  "text-3xl font-extrabold leading-tight tracking-tight text-heading sm:text-4xl";
const paragraph = "max-w-[65ch] leading-relaxed sm:text-lg";
const textLink =
  "inline-flex min-h-11 items-center gap-2 font-bold underline-offset-4 hover:underline";

function Brand() {
  return (
    <Link
      to="/"
      className="inline-flex min-h-11 items-center gap-1.5 text-xl font-extrabold tracking-tight"
    >
      <Droplets size={22} className="text-accent" aria-hidden="true" />
      LavaPro
    </Link>
  );
}

function SectionLinks() {
  return sections.map(([label, href]) => (
    <a key={href} href={href} className={textLink}>
      {label}
    </a>
  ));
}

function Header() {
  return (
    <header id="topo" tabIndex={-1} className="border-b border-border">
      <div
        className={`${container} flex flex-wrap items-center justify-between gap-x-3 py-4 lg:py-5`}
      >
        <div className="text-heading">
          <Brand />
        </div>
        <nav
          aria-label="Navegação institucional"
          className="order-last flex w-full flex-wrap gap-x-5 text-sm lg:order-none lg:w-auto lg:gap-x-8"
        >
          <SectionLinks />
        </nav>
        <nav
          aria-label="Acesso"
          className="flex items-center gap-3 text-sm sm:gap-5"
        >
          <Link to="/login" className={textLink}>
            Entrar
          </Link>
          <Link to="/register" className="action max-sm:px-3">
            Criar conta
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Routine() {
  return (
    <section
      id="rotina"
      tabIndex={-1}
      aria-labelledby="routine-title"
      className={`${container} py-10 lg:py-16`}
    >
      <h2 id="routine-title" className={sectionHeading}>
        Do balcão à entrega, acompanhe o mesmo carro
      </h2>
      <p className={`mt-4 ${paragraph}`}>
        A proposta do LavaPro é manter o pedido junto da identificação do
        veículo. Assim, quem assume a próxima etapa sabe o que foi combinado e o
        que ainda precisa conferir.
      </p>
      <figure className="mt-8">
        <figcaption className="mb-5 text-sm font-bold text-primary">
          Exemplo de atendimento
        </figcaption>
        <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <ol
            role="list"
            className="relative space-y-7 before:absolute before:bottom-0 before:left-[19px] before:top-5 before:w-0.5 before:bg-accent before:content-['']"
          >
            {steps.map(({ title, text }, index) => (
              <li className="relative flex items-start gap-4" key={title}>
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-heading text-sm font-bold text-surface"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 pt-1">
                  <h3 className="text-lg font-extrabold text-heading">
                    {title}
                  </h3>
                  <p className={`mt-2 ${paragraph}`}>{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="overflow-hidden rounded-card bg-heading text-surface">
            <WashBay />
            <div className="grid grid-cols-3 divide-x divide-sidebar-active border-t border-sidebar-active">
              {steps.map(({ detail, Icon }) => (
                <div
                  key={detail}
                  className="flex flex-col items-center gap-2 px-2 py-4 text-sm font-bold"
                >
                  <Icon size={22} className="text-accent" aria-hidden="true" />
                  {detail}
                </div>
              ))}
            </div>
          </div>
        </div>
      </figure>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-sidebar text-surface">
      <div className={`${container} grid gap-7 py-10 sm:grid-cols-3 lg:py-12`}>
        <div>
          <Brand />
          <p className="text-sm">Gestão para lava-rápidos</p>
          <a href="#topo" className={`mt-3 text-sm ${textLink}`}>
            Voltar ao topo <ArrowUp size={16} aria-hidden="true" />
          </a>
        </div>
        <nav aria-label="Conheça o LavaPro">
          <h2 className="font-extrabold">Conheça o LavaPro</h2>
          <div className="mt-2 flex flex-col items-start text-sm">
            <SectionLinks />
          </div>
        </nav>
        <nav aria-label="Acesso no rodapé">
          <h2 className="font-extrabold">Acesso</h2>
          <p className="mt-2 text-sm">Em breve</p>
          <div className="flex flex-col items-start text-sm">
            <Link to="/login" className={textLink}>
              Entrar
            </Link>
            <Link to="/register" className={textLink}>
              Criar conta
            </Link>
          </div>
        </nav>
      </div>
    </footer>
  );
}

export function Home() {
  return (
    <div className="bg-canvas text-text">
      <Header />
      <main>
        <section
          className={`${container} grid items-center gap-8 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-16`}
        >
          <div>
            <p className="mb-4 text-xs font-extrabold uppercase tracking-widest text-primary">
              Gestão de lava-rápidos
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-heading lg:text-[56px] lg:leading-[1.08]">
              Seu lava-rápido em ordem, da chegada à entrega.
            </h1>
            <p className={`mt-5 ${paragraph}`}>
              Qual carro vai para o box? A lavagem inclui aspiração? Já dá para
              entregar? O LavaPro está em desenvolvimento para reunir o que a
              equipe combinou com o cliente e o que falta fazer em cada veículo.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link
                to="/register"
                className="action"
                aria-describedby="access-notice"
              >
                Criar conta <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a href="#rotina" className={textLink}>
                Ver a rotina
              </a>
            </div>
            <p id="access-notice" className="mt-3 text-sm text-muted">
              Em breve você poderá entrar e criar sua conta.
            </p>
          </div>
          <WashBay />
        </section>
        <section
          id="desafio"
          tabIndex={-1}
          aria-labelledby="challenge-title"
          className="bg-surface"
        >
          <div
            className={`${container} grid gap-6 py-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16 lg:py-16`}
          >
            <div>
              <h2 id="challenge-title" className={sectionHeading}>
                Qual dos dois carros prata vai receber a aspiração?
              </h2>
              <p className={`mt-4 ${paragraph}`}>
                Dois carros parecidos chegam quase juntos. Um cliente pede só a
                lavagem externa. O outro também quer aspirar os bancos. Quem
                ouviu os pedidos está no balcão, mas quem vai lavar os carros já
                está no pátio.
              </p>
            </div>
            <p
              className={`rounded-r-card border-l-4 border-accent bg-canvas p-5 font-semibold ${paragraph}`}
            >
              Se o pedido ficou só na conversa, a equipe precisa parar e
              perguntar de novo ou corre o risco de fazer o serviço no carro
              errado.
            </p>
          </div>
        </section>
        <Routine />
        <section
          id="duvidas"
          tabIndex={-1}
          aria-labelledby="faq-title"
          className="bg-surface"
        >
          <div
            className={`${container} grid gap-6 py-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16 lg:py-16`}
          >
            <h2 id="faq-title" className={sectionHeading}>
              Dúvidas sobre o LavaPro
            </h2>
            <div className="divide-y divide-border border-y border-border">
              {questions.map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold text-heading [&::-webkit-details-marker]:hidden">
                    {question}
                    <ChevronDown
                      size={18}
                      className="shrink-0 text-primary group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className={`pb-4 ${paragraph}`}>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section
          className={`${container} flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-10 lg:py-16`}
        >
          <h2 className={sectionHeading}>
            Um pedido claro para quem recebe, lava e entrega.
          </h2>
          <a
            href="#rotina"
            className={`rounded-control border border-border bg-surface px-5 text-primary ${textLink}`}
          >
            Rever as etapas <ArrowRight size={18} aria-hidden="true" />
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
}
