import {
  LayoutDashboard,
  CircleDollarSign,
  Activity,
  Ticket,
  LogOut,
  RefreshCw,
  CircleCheck,
  Undo2,
} from "lucide-react";
import logo from "../../assets/brand/lavapro-logo-dark.svg";
import { Card, Button } from "../../components/Controls";
import { formatMoney } from "../../lib/format";
import { useFinancial } from "./useFinancial";
import { DailyRevenue } from "./DailyRevenue";

const metrics =
  "grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-4 md:grid-cols-3";
function Revenue({ data }) {
  return (
    <dl className={metrics}>
      {[
        [CircleDollarSign, "Faturamento do mês", data.monthRevenue],
        [Activity, "Faturamento de hoje", data.todayRevenue],
        [Ticket, "Ticket médio", data.averageTicket],
      ].map(([Icon, label, value]) => (
        <div
          key={label}
          className="group grid items-center gap-x-3 gap-y-1 rounded-card border border-border bg-surface p-3 first:col-span-full first:grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr] sm:px-4 md:first:col-span-1"
        >
          <dt className="contents">
            <span className="grid size-10 place-items-center rounded-control bg-peach text-primary sm:row-span-2 group-first:row-span-2">
              <Icon aria-hidden size={19} />
            </span>
            <span className="self-end text-xs font-bold text-support">
              {label}
            </span>
          </dt>
          <dd className="self-start text-lg font-extrabold leading-tight sm:text-xl">
            {formatMoney(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
function Payments({ data }) {
  return (
    <Card wide>
      <h2 className="text-base font-extrabold text-heading">Pagamentos</h2>
      <dl className="mt-4 divide-y divide-border">
        {[
          [CircleCheck, "Pagos", data.countPaid],
          [Undo2, "Estornados", data.countRefunded],
        ].map(([Icon, label, count]) => (
          <div
            key={label}
            className="flex flex-wrap items-center justify-between gap-2 py-4"
          >
            <dt className="flex items-center gap-2 text-sm font-semibold">
              <Icon
                size={18}
                className="rounded-control bg-peach p-2 text-primary size-9"
                aria-hidden
              />
              {label}
            </dt>
            <dd className="ml-auto text-xl font-extrabold text-heading">
              {count}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
const columns = "grid items-start gap-4 xl:grid-cols-[2fr_1fr]";
function Loading() {
  return (
    <div role="status" className="space-y-4 motion-safe:animate-pulse">
      <span className="sr-only">Carregando resumo financeiro…</span>
      <div className={metrics}>
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-20 rounded-card bg-border first:col-span-full md:first:col-span-1"
          />
        ))}
      </div>
      <div className={columns}>
        <div className="h-96 rounded-card bg-border md:h-[464px]" />
        <div className="h-56 rounded-card bg-border" />
      </div>
    </div>
  );
}
export function Dashboard({ token, setToken }) {
  const {
    data,
    isPending,
    isFetching,
    isError,
    dataUpdatedAt,
    refetch,
    expired,
  } = useFinancial(token, setToken);
  if (expired) return null;
  return (
    <div className="min-h-screen bg-canvas text-text lg:grid lg:grid-cols-[236px_minmax(0,1fr)]">
      <aside className="flex items-center gap-2 justify-between bg-sidebar px-4 py-3 text-surface lg:sticky lg:top-0 lg:gap-0 lg:h-screen lg:flex-col lg:items-stretch lg:justify-start lg:py-4">
        <img
          className="h-auto w-32 min-w-0 max-w-full lg:ml-2 lg:w-28 lg:self-start"
          src={logo}
          alt="LavaPro"
        />
        <p className="hidden lg:block mt-4 border-t border-sidebar-active px-2 pt-5 text-[10px] font-extrabold uppercase tracking-widest text-border">
          Visão geral
        </p>
        <div
          aria-current="page"
          className="mt-2 hidden border-l-[3px] border-accent items-center gap-3 rounded-control bg-sidebar-active p-3 text-sm font-bold lg:flex"
        >
          <LayoutDashboard size={16} aria-hidden />
          Dashboard
        </div>
        <button
          className="flex min-h-11 items-center gap-2 rounded-control px-3 text-sm font-bold hover:bg-sidebar-active lg:mt-auto"
          onClick={() => setToken(null)}
        >
          <LogOut size={18} aria-hidden />
          Sair
        </button>
      </aside>
      <main className="mx-auto w-full min-w-0 max-w-[1204px] space-y-4 px-4 py-6 tabular-nums [overflow-wrap:anywhere] sm:p-8 lg:py-6 [&_:focus-visible]:outline-primary">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-primary">
              Financeiro
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-heading md:text-[2rem] md:leading-tight">
              Visão geral
            </h1>
            <p
              role="status"
              className="mt-1 min-h-5 text-xs sm:text-sm text-support"
            >
              {data &&
                "Atualizado às " +
                  new Date(dataUpdatedAt).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
            </p>
          </div>
          {data && (
            <div>
              <Button busy={isFetching} onClick={() => refetch()}>
                {!isFetching && <RefreshCw aria-hidden size={18} />}
                {isFetching ? "Atualizando…" : "Atualizar"}
              </Button>
            </div>
          )}
        </header>
        {isPending ? (
          <Loading />
        ) : !data ? (
          <Card wide>
            <div className="flex flex-col items-center gap-4 py-8 text-center">
              <p role="alert" className="font-bold text-danger">
                Não foi possível carregar o resumo financeiro.
              </p>
              <div>
                <Button onClick={() => refetch()}>Tentar novamente</Button>
              </div>
            </div>
          </Card>
        ) : (
          <>
            {isError && (
              <p
                role="alert"
                className="rounded-control border border-danger bg-surface p-4 text-sm font-semibold text-danger"
              >
                Não foi possível atualizar. Mostrando os últimos dados
                disponíveis.
              </p>
            )}
            <Revenue data={data} />
            <div className={columns}>
              <DailyRevenue data={data} />
              <Payments data={data} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
