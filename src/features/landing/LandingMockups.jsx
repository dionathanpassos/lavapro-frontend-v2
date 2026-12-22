import { CheckCircle2 } from "lucide-react";
import { kanbanColumns, topServices } from "./landingData";
import lavaproLogoDark from "../../assets/brand/lavapro-logo-dark.svg";

export function HeroMockup() {
  return (
    <div className="relative mx-auto w-full min-w-0 max-w-[560px] sm:pb-14">
      <div className="mb-2 flex justify-end">
        <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold text-muted">
          Prévia ilustrativa · dados de exemplo
        </span>
      </div>

      {/* Card flutuante superior (Faturamento do mês) - sobreposto só em sm+ */}
      <div className="mb-3 rounded-control border border-border bg-surface px-4 py-2.5 shadow-lg sm:absolute sm:-right-3 sm:top-10 sm:z-20 sm:mb-0">
        <p className="text-[11px] font-semibold text-muted">
          Faturamento do mês
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-base font-extrabold text-heading">
            R$ 48.920,00
          </span>
          <span className="text-xs font-bold text-success">+12,4%</span>
        </div>
      </div>

      {/* Janela principal do painel */}
      <div
        aria-label="Exemplo ilustrativo do painel de operação do dia"
        className="overflow-hidden rounded-card border border-border bg-surface shadow-xl"
      >
        <div className="flex items-center gap-1.5 border-b border-border bg-canvas px-3.5 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
        </div>

        <div className="grid sm:grid-cols-[112px_1fr]">
          {/* Mini sidebar */}
          <div className="hidden flex-col gap-3 bg-sidebar p-3 text-surface sm:flex">
            <img
              src={lavaproLogoDark}
              alt="LavaPro"
              className="h-[22px] w-auto self-start"
            />
            <div className="space-y-1.5 pt-1">
              <div className="h-2 w-full rounded-full bg-sidebar-active" />
              <div className="h-2 w-4/5 rounded-full bg-sidebar-active" />
              <div className="h-2 w-3/4 rounded-full bg-accent" />
              <div className="h-2 w-full rounded-full bg-sidebar-active" />
            </div>
          </div>

          {/* Conteúdo interno */}
          <div className="min-w-0 space-y-4 p-4 sm:p-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
                Painel de operação
              </p>
              <p className="text-lg font-extrabold text-heading">
                Operação de hoje
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="min-w-0 rounded-control border border-border bg-canvas p-2.5">
                <p className="truncate text-[10px] font-semibold text-muted">
                  Faturamento
                </p>
                <p className="mt-0.5 text-xs font-extrabold text-heading sm:text-base">
                  R$ 1.860
                </p>
              </div>
              <div className="min-w-0 rounded-control border border-border bg-canvas p-2.5">
                <p className="truncate text-[10px] font-semibold text-muted">
                  Ordens do dia
                </p>
                <p className="mt-0.5 text-xs font-extrabold text-heading sm:text-base">
                  38
                </p>
              </div>
              <div className="min-w-0 rounded-control border border-border bg-canvas p-2.5">
                <p className="truncate text-[10px] font-semibold text-muted">
                  Atendimento
                </p>
                <p className="mt-0.5 text-xs font-extrabold text-heading sm:text-base">
                  42 min
                </p>
              </div>
            </div>

            {/* Mini gráfico de receita */}
            <div className="rounded-control border border-border bg-canvas p-3">
              <p className="mb-2 text-[11px] font-bold text-heading">
                Receita por dia
              </p>
              <svg
                viewBox="0 0 320 96"
                aria-hidden="true"
                className="h-24 w-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--color-accent)"
                      stopOpacity="0.28"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-accent)"
                      stopOpacity="0.03"
                    />
                  </linearGradient>
                </defs>
                <path
                  d="M0 78 L46 66 L94 70 L142 46 L190 52 L238 30 L286 24 L320 18 L320 96 L0 96 Z"
                  fill="url(#revenueFill)"
                />
                <path
                  d="M0 78 L46 66 L94 70 L142 46 L190 52 L238 30 L286 24 L320 18"
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Linha de serviço */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-canvas px-3 py-2.5">
              <span className="text-xs font-bold text-heading">
                Onix · Lavagem completa
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-bold text-primary">
                Em andamento
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Notificação ilustrativa (Civic pronto) - abaixo no mobile, posicionada sem cobrir o conteúdo em sm+ */}
      <div className="mt-3 flex items-start gap-2.5 rounded-control border border-border bg-surface p-3 shadow-lg sm:absolute sm:bottom-0 sm:-left-8 sm:z-20 sm:mt-0 sm:max-w-[240px]">
        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-canvas text-success">
          <CheckCircle2 size={16} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-heading">
            Civic · BRA-2E19 pronto
          </p>
          <p className="text-[11px] leading-snug text-muted">
            Exemplo: avisar o cliente pelo WhatsApp
          </p>
        </div>
      </div>
    </div>
  );
}

export function KanbanMockup() {
  return (
    <div className="min-w-0">
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[540px] grid-cols-3 gap-3 sm:min-w-0">
          {kanbanColumns.map((column) => (
            <div
              key={column.title}
              className="rounded-card bg-sidebar-active p-3"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold text-surface">
                  {column.title}
                </h3>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-surface px-1.5 text-[11px] font-extrabold text-heading">
                  {column.count}
                </span>
              </div>
              <div className="space-y-2.5">
                {column.cards.map((card) => (
                  <div
                    key={`${card.vehicle}-${card.plate}`}
                    className="rounded-control bg-surface p-3 text-text shadow-sm"
                  >
                    <p className="text-xs font-extrabold text-heading">
                      {card.vehicle}{" "}
                      <span className="font-semibold text-muted">
                        {card.plate}
                      </span>
                    </p>
                    <p className="mt-1 text-[11px] text-muted">{card.detail}</p>
                    {card.meta ? (
                      <p className="mt-1.5 text-[11px] font-semibold text-primary">
                        {card.meta}
                      </p>
                    ) : null}
                    {card.progress ? (
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-border">
                        <div
                          className={`h-full rounded-full bg-accent ${card.progress}`}
                        />
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-2 text-right text-xs text-surface opacity-75">
        Prévia ilustrativa com placas e atendimentos de exemplo
      </p>
    </div>
  );
}

export function DashboardMockup() {
  return (
    <div className="min-w-0">
      <div className="rounded-card border border-border bg-canvas p-4 shadow-sm sm:p-6">
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="min-w-0 rounded-control border border-border bg-surface p-2.5 sm:p-3">
            <p className="truncate text-[10px] font-semibold text-muted sm:text-[11px]">
              Faturamento do mês
            </p>
            <p className="mt-1 text-xs font-extrabold text-heading sm:text-lg">
              R$ 48.920
            </p>
          </div>
          <div className="min-w-0 rounded-control border border-border bg-surface p-2.5 sm:p-3">
            <p className="truncate text-[10px] font-semibold text-muted sm:text-[11px]">
              Ticket médio
            </p>
            <p className="mt-1 text-xs font-extrabold text-heading sm:text-lg">
              R$ 87,50
            </p>
          </div>
          <div className="min-w-0 rounded-control border border-border bg-surface p-2.5 sm:p-3">
            <p className="truncate text-[10px] font-semibold text-muted sm:text-[11px]">
              OS do mês
            </p>
            <p className="mt-1 text-xs font-extrabold text-heading sm:text-lg">
              559
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-control border border-border bg-surface p-4">
          <p className="text-xs font-extrabold text-heading">
            Serviços mais vendidos
          </p>
          <div className="mt-3.5 space-y-3">
            {topServices.map((service) => (
              <div key={service.name}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-text">
                    {service.name}
                  </span>
                  <span className="font-extrabold text-heading">
                    {service.count}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-canvas">
                  <div
                    className={`h-full rounded-full bg-accent ${service.width}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">
        Prévia ilustrativa com números de exemplo
      </p>
    </div>
  );
}
