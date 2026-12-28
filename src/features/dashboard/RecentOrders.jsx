import { Stage } from "../../components/OrderStage";
import { Card } from "../../components/Controls";
import { formatMoney } from "../../lib/format";

const dateTime = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});
function OrderRow({ order }) {
  const { id, createdAt, vehicle, totalAmount } = order;
  const car = [vehicle?.model, vehicle?.plate].filter(Boolean).join(" · ");
  return (
    <li className="order-columns grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-3 text-sm [overflow-wrap:anywhere]">
      <strong className="text-heading">
        <span className="sr-only">OS </span>#{id}
      </strong>
      <time dateTime={createdAt} className="text-right text-xs text-support">
        <span className="sr-only">Abertura </span>
        {dateTime.format(new Date(createdAt))}
      </time>
      <div className="order-vehicle col-span-full">
        <p className="font-bold text-heading">
          {car || "Veículo não informado"}
        </p>
        <p className="text-xs text-support">
          {vehicle?.customer?.name || "Cliente não informado"}
        </p>
      </div>
      <Stage o={order} />
      <strong className="text-right">
        {totalAmount == null ? (
          <span aria-label="Valor não informado" role="img">
            —
          </span>
        ) : (
          formatMoney(totalAmount)
        )}
      </strong>
    </li>
  );
}

export function RecentOrders({ orders }) {
  return (
    <Card wide>
      <h2 className="text-base font-extrabold text-heading">
        Últimas ordens de serviço
      </h2>
      {!orders.length ? (
        <p className="mt-4 text-sm text-support">
          Nenhuma ordem de serviço encontrada.
        </p>
      ) : (
        <div className="recent-orders">
          <div
            aria-hidden
            className="order-columns mt-4 hidden border-b border-border pb-2 text-xs font-bold text-support"
          >
            <span>OS</span>
            <span>Abertura</span>
            <span>Veículo / Cliente</span>
            <span>Status</span>
            <span className="text-right">Valor</span>
          </div>
          <ol className="divide-y divide-border">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ol>
        </div>
      )}
    </Card>
  );
}
