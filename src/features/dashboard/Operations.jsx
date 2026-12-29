import { Card } from "../../components/Controls";
import { formatMoney } from "../../lib/format";

const statuses = [
  ["waiting", "Aguardando", "var(--order-waiting-chart)"],
  ["inProgress", "Em andamento", "var(--order-progress-chart)"],
  ["ready", "Prontas", "var(--order-ready-chart)"],
  ["delivered", "Entregues", "var(--order-delivered-chart)"],
  ["canceled", "Canceladas", "var(--order-cancelled-chart)"],
];
const percent = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 1,
});
const heading = "text-base font-extrabold text-heading";

export function OrderStatus({ data }) {
  const total = statuses.reduce((sum, [key]) => sum + data[key], 0);
  let end = 0;
  const slices = statuses.map(([key, , color]) => {
    end += data[key];
    return color + " 0 " + (100 * end) / (total || 1) + "%";
  });
  return (
    <Card wide>
      <h2 className={heading}>Ordens de serviço por status</h2>
      <div className="mt-4 flex min-h-64 flex-col items-center justify-center gap-5 sm:flex-row sm:flex-wrap">
        <div
          className="grid size-36 shrink-0 place-items-center rounded-full bg-border sm:size-44"
          style={{
            backgroundImage: total
              ? "conic-gradient(" + slices.join(",") + ")"
              : undefined,
          }}
        >
          <div className="grid size-[70%] content-center rounded-full bg-surface text-center">
            <strong className="text-2xl text-heading">
              {total.toLocaleString("pt-BR")}
            </strong>
            <span className="text-xs font-semibold text-support">
              OS por status
            </span>
          </div>
        </div>
        <ul className="w-full min-w-0 sm:w-auto sm:flex-[1_1_15rem] divide-y divide-border text-sm">
          {statuses.map(([key, label, color]) => (
            <li
              key={key}
              className="grid grid-cols-[auto_1fr_auto_4rem] items-center gap-2 py-3"
            >
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span>{label}</span>
              <b>{data[key].toLocaleString("pt-BR")}</b>
              <span className="text-right text-support">
                {total ? percent.format(data[key] / total) : "—"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export function Services({ data }) {
  const max = data[0]?.totalSold;
  const total = data.reduce((sum, item) => sum + item.totalSold, 0);
  return (
    <Card wide>
      <h2 className={heading}>Serviços mais vendidos</h2>
      {!data.length ? (
        <p className="mt-4 text-sm text-support">Nenhum serviço vendido</p>
      ) : (
        <ol className="mt-5 space-y-4 text-sm">
          {data.map(({ serviceName, totalSold }, index) => (
            <li key={index}>
              <div className="flex justify-between gap-3">
                <span>{serviceName}</span>
                <span className="text-right">
                  {total > 0 && (
                    <span className="mr-2 text-support">
                      {percent.format(totalSold / total)}
                    </span>
                  )}
                  <b>{totalSold.toLocaleString("pt-BR")}</b>
                </span>
              </div>
              <div aria-hidden className="mt-1.5 h-2 rounded-full bg-canvas">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: (max ? (totalSold / max) * 100 : 0) + "%" }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

export function CashFlow({ data }) {
  return (
    <Card wide>
      <h2 className={heading}>Fluxo de caixa</h2>
      <dl className="mt-4 space-y-4">
        {[
          ["Entradas", data.income, "text-success"],
          ["Saídas", data.expense, "text-danger"],
          ["Saldo", data.balance, "text-heading !text-xl !font-extrabold"],
        ].map(([label, value, color]) => (
          <div
            key={label}
            className="rounded-control bg-canvas p-3 last:rounded-none last:border-t last:border-border last:bg-transparent last:px-0 last:pt-4"
          >
            <dt className="text-xs font-bold text-support">{label}</dt>
            <dd className={"mt-1 text-lg font-bold " + color}>
              {formatMoney(value)}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
