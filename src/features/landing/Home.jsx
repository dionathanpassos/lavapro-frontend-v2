import { useState } from "react";
import { ArrowRight, Check, Menu, Minus, Plus, X } from "lucide-react";
import { Link } from "react-router-dom";
import {
  dashboardHighlights,
  faqItems,
  features,
  footerLinks,
  navLinks,
  panelHighlights,
  steps,
  valueItems,
} from "./landingData";
import { DashboardMockup, HeroMockup, KanbanMockup } from "./LandingMockups";
import lavaproLogoLight from "../../assets/brand/lavapro-logo-light.svg";

const container = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

function Brand() {
  return (
    <Link to="/" className="inline-flex min-h-11 items-center">
      <img src={lavaproLogoLight} alt="LavaPro" className="h-8 w-auto sm:h-9" />
    </Link>
  );
}

function Header({ authenticated }) {
  const accessPath = authenticated ? "/dashboard" : "/login";
  const accessLabel = authenticated ? "Acessar plataforma" : "Entrar";
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      id="topo"
      className="sticky top-0 z-30 border-b border-border bg-canvas"
    >
      <div
        className={`${container} flex h-16 items-center justify-between gap-4`}
      >
        <Brand />

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-7 lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-text transition-colors hover:text-heading"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link
            to={accessPath}
            className="inline-flex min-h-11 items-center px-2 text-sm font-bold text-heading transition-colors hover:text-primary"
          >
            {accessLabel}
          </Link>
          <Link to="/register" className="action">
            Começar agora
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link to="/register" className="action px-3.5 text-xs">
            Começar
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((current) => !current)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border bg-surface text-heading transition-colors hover:bg-canvas"
          >
            {menuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-nav"
          className="border-t border-border bg-surface lg:hidden"
        >
          <nav
            aria-label="Navegação mobile"
            className={`${container} flex flex-col gap-1 py-4`}
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 items-center rounded-control px-3 text-sm font-semibold text-text hover:bg-canvas hover:text-heading"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              <Link
                to={accessPath}
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface text-sm font-bold text-heading hover:bg-canvas"
              >
                {accessLabel}
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="action w-full"
              >
                Começar agora
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function FaqAccordion() {
  const [openId, setOpenId] = useState(faqItems[0].id);

  return (
    <div className="mx-auto mt-10 max-w-3xl space-y-3">
      {faqItems.map((item) => {
        const isOpen = openId === item.id;
        const buttonId = `faq-button-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-control border border-border bg-surface"
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-extrabold text-heading transition-colors hover:bg-canvas sm:text-base"
              >
                <span>{item.question}</span>
                {isOpen ? (
                  <Minus
                    size={18}
                    className="shrink-0 text-primary"
                    aria-hidden="true"
                  />
                ) : (
                  <Plus
                    size={18}
                    className="shrink-0 text-primary"
                    aria-hidden="true"
                  />
                )}
              </button>
            </h3>
            {isOpen ? (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted sm:text-base"
              >
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function Home({ authenticated }) {
  return (
    <div className="min-h-screen bg-canvas text-text">
      <Header authenticated={authenticated} />

      <main>
        {/* 2. Hero assimétrico */}
        <section className="py-12 lg:py-20">
          <div
            className={`${container} grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12`}
          >
            <div>
              <span className="inline-flex items-center rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-bold text-primary">
                Gestão feita para lava rápido
              </span>

              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-heading sm:text-5xl lg:text-[52px]">
                Seu lava-rápido em movimento.{" "}
                <span className="text-accent">Sua operação sob controle.</span>
              </h1>

              <p className="mt-5 max-w-[50ch] text-base leading-relaxed text-muted sm:text-lg">
                Ordens de serviço, clientes, pagamentos e a operação do dia em
                um só lugar. Menos papel e menos esquecimento, mais carros
                atendidos.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/register" className="action">
                  Começar agora <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a
                  href="#painel"
                  className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-5 text-sm font-bold text-heading transition-colors hover:border-heading hover:bg-canvas"
                >
                  Ver demonstração
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-muted sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Check
                    size={15}
                    className="text-primary"
                    aria-hidden="true"
                  />
                  Funciona no celular e no computador
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check
                    size={15}
                    className="text-primary"
                    aria-hidden="true"
                  />
                  Sem instalar nada
                </span>
              </div>
            </div>

            <HeroMockup />
          </div>
        </section>

        {/* 3. Faixa de valor */}
        <section className="border-y border-border bg-surface py-10 lg:py-12">
          <div className={`${container} grid gap-8 md:grid-cols-3`}>
            {valueItems.map((item) => (
              <div key={item.title} className="text-center md:px-3">
                <h2 className="text-base font-extrabold text-heading">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Funcionalidades */}
        <section
          id="funcionalidades"
          className="scroll-mt-20 py-16 lg:py-24"
          aria-labelledby="features-title"
        >
          <div className={container}>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
                Funcionalidades
              </p>
              <h2
                id="features-title"
                className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl"
              >
                Tudo o que o seu lava rápido precisa no dia a dia
              </h2>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ title, text, Icon, soon }) => (
                <article
                  key={title}
                  className="relative flex flex-col rounded-card border border-border bg-surface p-6 transition-shadow hover:shadow-md"
                >
                  {soon ? (
                    <span className="absolute right-5 top-5 inline-flex items-center rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-bold text-heading">
                      Em breve
                    </span>
                  ) : null}
                  <div className="grid h-10 w-10 place-items-center rounded-control bg-canvas text-primary">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-base font-extrabold text-heading">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Painel de operação */}
        <section
          id="painel"
          className="scroll-mt-20 bg-sidebar py-16 text-surface lg:py-24"
          aria-labelledby="panel-title"
        >
          <div
            className={`${container} grid items-center gap-10 lg:grid-cols-[0.95fr_1.15fr] lg:gap-14`}
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-accent">
                Painel de operação
              </p>
              <h2
                id="panel-title"
                className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-surface sm:text-4xl"
              >
                Saiba o que fazer agora, sem perguntar pra ninguém
              </h2>
              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-surface opacity-85">
                O quadro mostra cada ordem por status. Carros esperando há muito
                tempo ou prontos sem retirada ganham destaque.
              </p>
              <ul className="mt-6 space-y-3">
                {panelHighlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-surface"
                  >
                    <Check
                      size={17}
                      className="mt-0.5 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <KanbanMockup />
          </div>
        </section>

        {/* 6. Como funciona */}
        <section
          id="como-funciona"
          className="scroll-mt-20 py-16 lg:py-24"
          aria-labelledby="steps-title"
        >
          <div className={container}>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
                Como funciona
              </p>
              <h2
                id="steps-title"
                className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl"
              >
                Pronto para usar em três passos
              </h2>
            </div>

            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="space-y-3">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 place-items-center rounded-full bg-primary text-sm font-extrabold text-surface"
                  >
                    {index + 1}
                  </span>
                  <h3 className="text-lg font-extrabold text-heading">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 7. Dashboard */}
        <section
          className="border-y border-border bg-surface py-16 lg:py-24"
          aria-labelledby="dashboard-title"
        >
          <div
            className={`${container} grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14`}
          >
            <div className="order-2 lg:order-1">
              <DashboardMockup />
            </div>

            <div className="order-1 lg:order-2">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
                Dashboard
              </p>
              <h2
                id="dashboard-title"
                className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-heading sm:text-4xl"
              >
                Os números do mês, sem montar planilha
              </h2>
              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-muted">
                Veja quanto entrou, quais serviços mais vendem e como o caixa
                está. Decida preços e escala com dados, não com palpite.
              </p>
              <ul className="mt-6 space-y-2.5">
                {dashboardHighlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm font-medium text-text"
                  >
                    <Check
                      size={17}
                      className="mt-0.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 8. Perguntas frequentes */}
        <section
          id="perguntas"
          className="scroll-mt-20 py-16 lg:py-24"
          aria-labelledby="faq-title"
        >
          <div className={container}>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
                Perguntas frequentes
              </p>
              <h2
                id="faq-title"
                className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl"
              >
                Ficou com dúvida?
              </h2>
            </div>

            <FaqAccordion />
          </div>
        </section>

        {/* 9. CTA final */}
        <section className="pb-16 lg:pb-24" aria-labelledby="cta-title">
          <div className={container}>
            <div className="relative overflow-hidden rounded-card bg-sidebar px-6 py-14 text-center text-surface sm:px-12 lg:py-20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary opacity-25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-sidebar-active opacity-70"
              />

              <div className="relative mx-auto max-w-2xl">
                <h2
                  id="cta-title"
                  className="text-3xl font-extrabold leading-tight tracking-tight text-surface sm:text-4xl"
                >
                  Coloque o seu lava rápido no controle ainda hoje
                </h2>
                <p className="mt-4 text-base text-surface opacity-85">
                  Crie sua conta e comece a registrar as ordens de serviço.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/register"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-6 text-sm font-bold text-surface transition-colors hover:bg-accent"
                  >
                    Criar minha conta{" "}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <span
                    aria-disabled="true"
                    className="inline-flex min-h-11 items-center gap-2 rounded-control border border-muted bg-sidebar-active px-5 text-sm font-semibold text-surface"
                  >
                    <span>Falar com a equipe</span>
                    <span className="rounded-full bg-sidebar px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
                      Em breve
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Rodapé */}
      <footer className="border-t border-border bg-surface py-8">
        <div
          className={`${container} flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left`}
        >
          <Brand />

          <nav
            aria-label="Links institucionais"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted"
          >
            {footerLinks.map((label) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <span className="font-semibold text-text">{label}</span>
                <span className="rounded-full border border-border bg-canvas px-1.5 py-0.5 text-[10px] font-semibold text-muted">
                  Em breve
                </span>
              </span>
            ))}
          </nav>

          <p className="text-xs text-muted">© 2026 LavaPro</p>
        </div>
      </footer>
    </div>
  );
}
