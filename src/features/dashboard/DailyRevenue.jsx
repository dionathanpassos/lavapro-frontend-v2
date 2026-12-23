import { lazy, Suspense } from "react";
import { Card } from "../../components/Controls";
const RevenueChart = lazy(() => import("./RevenueChart"));
function civil(date) {
  return date.split("-").reverse().join("/");
}
export function DailyRevenue({ data }) {
  const rows = data.revenueByDate;
  const empty = ![
    data.monthRevenue,
    data.todayRevenue,
    data.averageTicket,
    data.countPaid,
    data.countRefunded,
  ].some(Boolean);
  return (
    <Card wide>
      <h2 className="text-base font-extrabold text-heading">Receita por dia</h2>
      {!rows.length ? (
        <p className="grid min-h-48 place-items-center text-center text-support">
          {empty
            ? "Ainda não há movimentação financeira."
            : "Sem dados diários para exibir."}
        </p>
      ) : (
        <>
          <p className="mt-1 text-xs text-support">
            {civil(rows[0].date)}
            {rows.length > 1 && " a " + civil(rows.at(-1).date)} · Somente datas
            informadas
          </p>
          <Suspense
            fallback={
              <div
                role="status"
                className="grid h-64 place-items-center text-sm text-support"
              >
                Carregando gráfico…
              </div>
            }
          >
            <RevenueChart rows={rows} />
          </Suspense>
        </>
      )}
    </Card>
  );
}
