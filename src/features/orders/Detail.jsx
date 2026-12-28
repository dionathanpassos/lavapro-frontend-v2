import { Stage } from "../../components/OrderStage";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { formatMoney, formatPhone } from "../../lib/format";
import { card, field, date, total, Next, Modal, Picker } from "./controls";
const methods = {
  PIX: "Pix",
  CASH: "Dinheiro",
  CREDIT_CARD: "Crédito",
  DEBIT_CARD: "Débito",
  BANK_TRANSFER: "Transferência bancária",
};
const paid = (o) =>
  o.isPaid || o.payments.some((p) => p.paymentStatus === "PAID");
const canceled = (o) => !!o.deletedAt || o.status === "CANCELLED";
const quantitySchema = z.object({
  quantity: z.coerce.number().int().positive(),
});

function Quantity({ item, submit, close, ops }) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: { quantity: item.quantity ?? 1 },
    resolver: zodResolver(quantitySchema),
  });
  const value = Number(useWatch({ control, name: "quantity" }));
  return (
    <form
      className="space-y-3"
      onSubmit={handleSubmit(({ quantity }) => submit(quantity))}
    >
      <p className="font-bold">
        {item.serviceName ?? item.name} ·{" "}
        {formatMoney(item.unitPrice ?? item.price)}
      </p>
      <fieldset
        disabled={ops.busy}
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          className="customer-btn"
          aria-label="Diminuir quantidade"
          onClick={() => setValue("quantity", Math.max(1, value - 1))}
        >
          −
        </button>
        <input
          aria-label="Quantidade"
          className="h-11 w-16 rounded-control border border-support text-center"
          type="number"
          inputMode="numeric"
          {...register("quantity")}
        />
        <button
          type="button"
          className="customer-btn"
          aria-label="Aumentar quantidade"
          onClick={() => setValue("quantity", value + 1)}
        >
          +
        </button>
        <button className="action">
          {item.quantity ? "Salvar" : "Adicionar item"}
        </button>
        <button type="button" className="customer-btn" onClick={close}>
          Cancelar
        </button>
      </fieldset>
      {errors.quantity && (
        <p role="alert" className="text-danger">
          Informe uma quantidade inteira maior que zero.
        </p>
      )}
      {ops.error && (
        <p role="alert" className="text-danger">
          {ops.error.fields?.quantity ??
            ops.error.fields?.serviceCatalogId ??
            ops.error.text}
        </p>
      )}
    </form>
  );
}
function Items({ o, ops, reason }) {
  const [selected, select] = useState(null);
  async function submit(quantity) {
    const edit = selected.quantity != null;
    if (
      await ops.run(
        {
          id: o.id,
          action: edit ? "edit" : "add",
          target: selected.id,
          values: edit
            ? { quantity }
            : { quantity, serviceCatalogId: selected.id },
        },
        edit ? "Quantidade atualizada" : "Item adicionado",
      )
    ) {
      select(null);
      requestAnimationFrame(() =>
        document.getElementById("catalogSearch")?.focus(),
      );
    }
  }
  return (
    <section className={card}>
      <h2 className="text-lg font-extrabold">
        {!reason && !o.items.length ? "Adicionar item" : "Itens da OS"}
      </h2>
      {reason ? (
        <p className="text-sm text-support">
          Itens somente para leitura · {reason}
        </p>
      ) : (
        <>
          <div hidden={!!selected}>
            <Picker
              disabled={ops.busy}
              choose={(item) => {
                ops.clear();
                select(item);
              }}
            />
          </div>
          {selected && (
            <Quantity
              key={selected.id}
              item={selected}
              ops={ops}
              submit={submit}
              close={() => select(null)}
            />
          )}
        </>
      )}
      {!o.items.length ? (
        <p className="text-sm text-support">Nenhum item lançado.</p>
      ) : (
        o.items.map((item) => (
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3"
            key={item.id}
          >
            <div className="min-w-0 flex-1">
              <strong>{item.serviceName}</strong>
              <p className="text-sm text-support">
                {item.quantity} × {formatMoney(item.unitPrice)}
              </p>
            </div>
            <strong>{formatMoney(item.totalPrice)}</strong>
            {!reason && (
              <div className="flex gap-2">
                <button
                  className="customer-btn"
                  disabled={ops.busy || !!selected}
                  onClick={() => {
                    ops.clear();
                    select(item);
                  }}
                >
                  Editar
                </button>
                <button
                  className="customer-btn text-danger"
                  disabled={ops.busy || !!selected}
                  onClick={() =>
                    ops.run(
                      { action: "remove", target: item.id },
                      "Item removido",
                      "Remover " + item.serviceName + " da OS #" + o.id + "?",
                      "Remover",
                    )
                  }
                >
                  Remover
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </section>
  );
}
function Payment({ o, ops, close, refresh }) {
  const [method, set] = useState("");
  const [review, confirm] = useState(null);
  const [warning, warn] = useState("");
  const amount = o.totalAmount;
  async function proceed() {
    const result = await refresh();
    if (!result.isSuccess) {
      warn("Não foi possível conferir a OS.");
      return;
    }
    const current = result.data;
    if (
      paid(current) ||
      canceled(current) ||
      current.totalAmount == null ||
      amount !== current.totalAmount
    ) {
      confirm(null);
      warn("A OS mudou. Confira o total e o histórico.");
      return;
    }
    if (review !== amount) {
      confirm(amount);
      return;
    }
    if (
      await ops.run(
        {
          action: "pay",
          values: { serviceOrderId: o.id, paymentMethod: method },
        },
        "Pagamento registrado",
      )
    )
      close();
  }
  return (
    <Modal
      title="Registrar pagamento"
      close={close}
      busy={ops.busy && !ops.notice}
    >
      <p>
        OS #{o.id} · {o.vehicle.plate} · {o.vehicle.customer.name}
      </p>
      <strong className="block text-2xl">{total(o)}</strong>
      <p className="text-sm">
        Registrar o pagamento bloqueia alterações nos itens.
      </p>
      {paid(o) || canceled(o) ? (
        <p>Confira a situação da OS e o histórico.</p>
      ) : amount == null ? (
        <button className="customer-btn" onClick={() => refresh()}>
          Atualizar total
        </button>
      ) : (
        <>
          <label className="block font-bold">
            Forma de pagamento
            <select
              className={field}
              value={method}
              disabled={ops.busy}
              onChange={(e) => {
                set(e.target.value);
                confirm(null);
              }}
            >
              <option value="">Selecione</option>
              {Object.entries(methods).map(([k, v]) => (
                <option value={k} key={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          {review === amount && (
            <p className="rounded-control bg-canvas p-3 font-bold">
              Confirmar {total(o)} em {methods[method]}?
            </p>
          )}
          <button
            className="action w-full disabled:opacity-50"
            disabled={!method || ops.busy}
            onClick={proceed}
          >
            {review === amount ? "Confirmar pagamento" : "Revisar pagamento"}
          </button>
        </>
      )}
      {warning && <p role="alert">{warning}</p>}
      {ops.error && (
        <p role="alert" className="text-danger">
          {ops.error.text}
        </p>
      )}
      {ops.notice}
    </Modal>
  );
}
function History({ o, ops }) {
  return (
    <section className={card}>
      <h2 className="font-extrabold">Histórico de pagamentos</h2>
      {!o.payments.length && (
        <p className="text-sm text-support">Sem pagamento registrado</p>
      )}
      {o.payments.map((p) => {
        const active = p.paymentStatus === "PAID";
        const method = methods[p.paymentMethod] ?? p.paymentMethod;
        return (
          <div
            key={p.id}
            className="space-y-2 border-t border-border pt-3 text-sm"
          >
            <strong>
              {formatMoney(p.amount)} · {method}
            </strong>
            <p className={active ? "font-bold text-success" : "text-support"}>
              {active
                ? "Pago"
                : p.paymentStatus === "CANCELED"
                  ? "Cancelado"
                  : p.paymentStatus}{" "}
              · {date(p.paidAt ?? p.createdAt)}
            </p>
            {p.canceledAt && <p>Cancelado em {date(p.canceledAt)}</p>}
            {active && (
              <button
                className="customer-btn text-danger"
                disabled={ops.busy}
                onClick={() =>
                  ops.run(
                    { action: "cancelPayment", target: p.id },
                    "Pagamento cancelado",
                    "Cancelar pagamento de " +
                      formatMoney(p.amount) +
                      " em " +
                      method +
                      " da OS #" +
                      o.id +
                      "?",
                    "Cancelar pagamento",
                  )
                }
              >
                Cancelar pagamento
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
}
export function Detail({ o, ops, refresh }) {
  const [pay, show] = useState(false);
  const [notes, set] = useState(null);
  const v = o.vehicle;
  const closed = canceled(o) || o.status === "DELIVERED";
  const reason = canceled(o)
    ? "OS cancelada"
    : paid(o)
      ? "Pagamento registrado"
      : closed
        ? "OS entregue"
        : "";
  const payment = !paid(o) && !canceled(o) && (
    <button
      className="customer-btn"
      disabled={ops.busy}
      onClick={() => {
        ops.clear();
        show(true);
      }}
    >
      Registrar pagamento
    </button>
  );
  return (
    <div className="group/order space-y-4 pb-44 lg:pb-0">
      <section className={card}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-heading">
              {v.plate} · {v.model} {v.color}
            </h2>
            <p>
              {v.customer.name} · {formatPhone(v.customer.phone)}
            </p>
            <p className="text-sm text-support">
              Aberta em {date(o.createdAt)}
            </p>
          </div>
          {!canceled(o) && (
            <details>
              <summary className="customer-btn cursor-pointer">
                Mais opções
              </summary>
              <button
                disabled={ops.busy}
                className="customer-btn mt-2 flex text-danger"
                onClick={() =>
                  ops.run(
                    { action: "cancelOrder", id: o.id },
                    "OS #" + o.id + " cancelada",
                    "Cancelar a OS #" +
                      o.id +
                      " do veículo " +
                      v.plate +
                      "? Os pagamentos não serão cancelados.",
                    "Confirmar cancelamento",
                  )
                }
              >
                Cancelar OS
              </button>
            </details>
          )}
        </div>
        {notes == null ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="whitespace-pre-wrap text-sm">
              {o.observations || "Sem observações"}
            </p>
            {!closed && (
              <button
                className="customer-btn"
                onClick={() => set(o.observations ?? "")}
              >
                Editar observações
              </button>
            )}
          </div>
        ) : (
          !closed && (
            <div className="space-y-2">
              <textarea
                aria-label="Observações"
                className={field}
                value={notes}
                disabled={ops.busy}
                onChange={(e) => set(e.target.value)}
              />
              <button
                className="action"
                disabled={ops.busy}
                onClick={async () => {
                  if (
                    await ops.run(
                      {
                        id: o.id,
                        action: "notes",
                        values: { observations: notes },
                      },
                      "Observações salvas",
                    )
                  )
                    set(null);
                }}
              >
                Salvar
              </button>{" "}
              <button className="customer-btn" onClick={() => set(null)}>
                Cancelar
              </button>
            </div>
          )
        )}
      </section>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(270px,1fr)]">
        <div className="flex flex-wrap items-center justify-between gap-2 lg:hidden">
          <Stage o={o} />
          <strong>
            {paid(o)
              ? "Pago"
              : o.payments.length
                ? "Sem pagamento ativo"
                : "Sem pagamento registrado"}
          </strong>
        </div>
        <Items o={o} ops={ops} reason={reason} />
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-4 lg:max-h-[95dvh] lg:overflow-auto">
          <section className={card + " hidden lg:block"}>
            <Stage o={o} />
            <p className="text-sm text-support">Total da OS</p>
            <p className="text-2xl font-extrabold">{total(o)}</p>
            <div className="flex flex-wrap gap-2">
              <Next o={o} ops={ops} primary={!!o.items.length} />
              {payment}
            </div>
            {paid(o) && <strong className="block text-success">Pago</strong>}
          </section>
          <History o={o} ops={ops} />
        </aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface p-3 group-has-[input:focus]/order:hidden group-has-[textarea:focus]/order:hidden lg:hidden">
        <strong>{total(o)}</strong>
        <Next o={o} ops={ops} primary={!!o.items.length} />
        {payment}
      </div>
      {pay && (
        <Payment o={o} ops={ops} refresh={refresh} close={() => show(false)} />
      )}
    </div>
  );
}
