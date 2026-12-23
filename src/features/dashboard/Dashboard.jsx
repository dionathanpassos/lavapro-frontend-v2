import {
  CircleDollarSign,
  Activity,
  Ticket,
  RefreshCw,
  CircleCheck,
  Undo2,
} from "lucide-react";
import { HeaderContent } from "../../app/layout/Header";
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
export function Dashboard() {
  const {
    data,
    isPending,
    isFetching,
    isError,
    dataUpdatedAt,
    refetch,
    expired,
  } = useFinancial();
  if (expired) return null;
  return (
    <>
      <HeaderContent
        section="Financeiro"
        title="Visão geral"
        status={
          data &&
          "Atualizado às " +
            new Date(dataUpdatedAt).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })
        }
      >
        {data && (
          <div>
            <Button busy={isFetching} onClick={() => refetch()}>
              {!isFetching && <RefreshCw aria-hidden size={18} />}
              {isFetching ? "Atualizando…" : "Atualizar"}
            </Button>
          </div>
        )}
      </HeaderContent>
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
    </>
  );
}
