import {
  Activity,
  CircleDollarSign,
  Ticket,
  RefreshCw,
  CircleCheck,
  Undo2,
  ClipboardList,
  Users,
} from "lucide-react";
import { HeaderContent } from "../../app/layout/Header";
import { Card, Button } from "../../components/Controls";
import { formatMoney } from "../../lib/format";
import { useDashboard } from "./useDashboard";
import { DailyRevenue } from "./DailyRevenue";
import { OrderStatus, CashFlow, Services } from "./Operations";
import { RecentOrders } from "./RecentOrders";
import "./overview.css";

const time = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
});

function Block({ area, query, label, children, compact = false }) {
  const { data, isError, isFetching, dataUpdatedAt, refetch } = query;
  return (
    <div
      style={{ gridArea: area }}
      className="flex min-w-0 flex-col gap-2 [&>section]:flex-1"
    >
      {isError && (
        <div
          role="alert"
          className="rounded-card border border-border bg-surface p-3 text-sm font-semibold text-danger"
        >
          {data
            ? "Dados desatualizados. Última atualização às " +
              time.format(dataUpdatedAt) +
              "."
            : "Não foi possível carregar " + label + "."}
          <button
            className="block min-h-11 text-left font-bold text-primary underline underline-offset-4 hover:text-heading disabled:text-support"
            disabled={isFetching}
            onClick={() => refetch({ cancelRefetch: false })}
          >
            {isFetching ? "Atualizando…" : "Tentar novamente"}
          </button>
        </div>
      )}
      {data
        ? children(data)
        : !isError && (
            <div
              role="status"
              className={
                "flex-1 rounded-card bg-border motion-safe:animate-pulse " +
                (compact ? "min-h-20" : "min-h-64")
              }
            >
              <span className="sr-only">Carregando {label}…</span>
            </div>
          )}
    </div>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <dl className="flex flex-1 flex-wrap items-center gap-3 rounded-card border border-border bg-surface p-3 sm:px-4">
      <dt className="contents">
        <span className="grid size-10 place-items-center rounded-control bg-peach text-primary">
          <Icon aria-hidden size={19} />
        </span>
        <span className="sr-only">{label}</span>
      </dt>
      <dd className="min-w-0 flex-[1_1_8rem]">
        <span aria-hidden className="block text-xs font-bold text-support">
          {label}
        </span>
        <strong className="mt-1 block text-lg font-extrabold leading-tight sm:text-xl">
          {value}
        </strong>
      </dd>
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

export function Dashboard() {
  const {
    orders,
    customers,
    financial,
    cash,
    services,
    recentOrders,
    busy,
    expired,
    failed,
    updatedAt,
    refresh,
  } = useDashboard();
  if (expired) return null;
  const status = busy
    ? updatedAt
      ? "Atualizando…"
      : "Carregando…"
    : failed
      ? "Alguns dados estão indisponíveis ou desatualizados."
      : "Atualizado às " + time.format(updatedAt);
  return (
    <>
      <HeaderContent
        section="Painel de operação"
        title="Visão geral"
        status={status}
      >
        <div>
          <Button busy={busy} onClick={refresh}>
            {!busy && <RefreshCw aria-hidden size={18} />}
            {busy ? "Atualizando…" : "Atualizar"}
          </Button>
        </div>
      </HeaderContent>
      <div className="overview-metrics grid gap-4">
        {[
          ["monthRevenue", "Faturamento do mês", CircleDollarSign],
          ["todayRevenue", "Faturamento de hoje", Activity],
          ["averageTicket", "Ticket médio", Ticket],
        ].map(([key, label, icon]) => (
          <Block
            compact
            key={key}
            area={key}
            query={financial}
            label={label.toLowerCase()}
          >
            {(data) => (
              <Metric
                icon={icon}
                label={label}
                value={formatMoney(data[key])}
              />
            )}
          </Block>
        ))}
        <Block compact area="orders" query={orders} label="as OS do mês">
          {(data) => (
            <Metric
              icon={ClipboardList}
              label="OS do mês"
              value={data.totalMonth.toLocaleString("pt-BR")}
            />
          )}
        </Block>
        <Block compact area="customers" query={customers} label="os clientes">
          {(data) => (
            <Metric
              icon={Users}
              label="Clientes cadastrados"
              value={data.total.toLocaleString("pt-BR")}
            />
          )}
        </Block>
      </div>
      <div className="overview-grid grid gap-4">
        <Block area="daily" query={financial} label="a receita por dia">
          {(data) => <DailyRevenue data={data} />}
        </Block>
        <Block area="statuses" query={orders} label="as ordens por status">
          {(data) => <OrderStatus data={data} />}
        </Block>
        <Block area="payments" query={financial} label="os pagamentos">
          {(data) => <Payments data={data} />}
        </Block>
        <Block area="cash" query={cash} label="o fluxo de caixa">
          {(data) => <CashFlow data={data} />}
        </Block>
        <Block
          area="services"
          query={services}
          label="os serviços mais vendidos"
        >
          {(data) => <Services data={data} />}
        </Block>
        <Block
          area="recent"
          query={recentOrders}
          label="as últimas ordens de serviço"
        >
          {(data) => <RecentOrders orders={data} />}
        </Block>
      </div>
    </>
  );
}
