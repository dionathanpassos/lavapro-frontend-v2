import {
  Check,
  Diamond,
  Banknote,
  CreditCard,
  WalletCards,
  Landmark,
  CarFront,
  UserRound,
} from "lucide-react";
import { Stage, stages } from "../../components/OrderStage";
import { useState, useRef, useLayoutEffect } from "react";
import { OrderCart } from "./OrderCart";
import { formatMoney, formatPhone } from "../../lib/format";
import { card, field, date, total, Next, Modal } from "./controls";
const methods = {
  PIX: "Pix",
  CASH: "Dinheiro",
  DEBIT_CARD: "Cartão de débito",
  CREDIT_CARD: "Cartão de crédito",
  BANK_TRANSFER: "Transferência bancária",
};
const paid = (o) =>
  o.isPaid || o.payments.some((p) => p.paymentStatus === "PAID");
const canceled = (o) => !!o.deletedAt || o.status === "CANCELLED";
function Items({ o, ops, reason, launchCartRef }) {
  const [cart, open] = useState(null);
  useLayoutEffect(() => {
    if (launchCartRef.current !== o.id) return;
    const frame = requestAnimationFrame(() => {
      launchCartRef.current = null;
      if (!reason) open({});
    });
    return () => cancelAnimationFrame(frame);
  }, [launchCartRef, o.id, reason]);
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">Serviços e produtos</h2>
        {!reason && (
          <button
            className={o.items.length ? "customer-btn" : "action"}
            disabled={ops.busy}
            onClick={() => {
              ops.clear();
              open({});
            }}
          >
            Adicionar item
          </button>
        )}
      </div>
      {reason ? (
        <p className="text-sm text-support">
          Itens somente para leitura · {reason}
        </p>
      ) : (
        cart && (
          <OrderCart
            o={o}
            ops={ops}
            initial={cart.id}
            close={() => open(null)}
          />
        )
      )}
      {!o.items.length ? (
        <p className="text-sm text-support">Nenhum item lançado.</p>
      ) : (
        o.items.map((item) => (
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3"
            key={item.id}
          >
            <div className="min-w-32 flex-1">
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
                  disabled={ops.busy}
                  onClick={() => {
                    ops.clear();
                    open({ id: item.id });
                  }}
                >
                  Editar
                </button>
                <button
                  className="customer-btn text-danger"
                  disabled={ops.busy}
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
const icons = {
  PIX: Diamond,
  CASH: Banknote,
  DEBIT_CARD: CreditCard,
  CREDIT_CARD: WalletCards,
  BANK_TRANSFER: Landmark,
};
function Payment({ o, ops, close, refresh }) {
  const [method, set] = useState("");
  const [review, confirm] = useState(null);
  const [warning, warn] = useState("");
  const [failed, fail] = useState(false);
  const lock = useRef(false);
  const amount = o.totalAmount;
  const reviewing = review !== null && review === amount;
  const unavailable = paid(o) || canceled(o);
  const [checking, check] = useState(false);
  const blocked = checking;
  async function proceed() {
    if (lock.current) return;
    lock.current = true;
    check(true);
    warn("");
    try {
      const result = await refresh();
      if (!result.isSuccess) {
        fail(true);
        confirm(null);
        warn("Não foi possível conferir a OS.");
        return;
      }
      fail(false);
      const current = result.data;
      if (
        paid(current) ||
        canceled(current) ||
        current.totalAmount == null ||
        amount !== current.totalAmount
      ) {
        confirm(null);
        warn(
          current.totalAmount !== amount
            ? "O total mudou. Confira o valor atualizado."
            : "Confira a situação da OS e o histórico.",
        );
        return;
      }
      if (failed || !method) return;
      if (!reviewing) {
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
      else confirm(null);
    } finally {
      lock.current = false;
      check(false);
    }
  }
  return (
    <Modal
      wide
      title={"Registrar pagamento · OS #" + o.id}
      close={close}
      busy={blocked}
    >
      <div className="grid items-start gap-5 border-t border-border pt-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="space-y-3 rounded-card bg-canvas p-4 text-sm">
          <p>
            <strong className="block text-base">
              {o.vehicle.plate} · {o.vehicle.model}
            </strong>
            {o.vehicle.customer.name}
          </p>
          <div className="border-t border-border pt-3">
            Total da OS
            <strong className="block text-2xl text-heading">{total(o)}</strong>
          </div>
          <p>Após o pagamento, os itens não poderão ser alterados.</p>
        </div>
        <div className="min-w-0 space-y-3">
          {unavailable ? (
            <p>Confira a situação da OS e o histórico.</p>
          ) : reviewing ? (
            <div className="space-y-3" role="status">
              <h3 className="font-bold">Confira o pagamento</h3>
              <p className="rounded-control border border-primary p-4 font-bold">
                {methods[method]} · {total(o)}
              </p>
              <button
                className="customer-btn"
                disabled={blocked}
                onClick={() => {
                  confirm(null);
                  requestAnimationFrame(() =>
                    document
                      .querySelector(
                        'dialog[open] input[name="paymentMethod"]:checked',
                      )
                      ?.focus(),
                  );
                }}
              >
                Alterar forma
              </button>
            </div>
          ) : (
            <fieldset
              disabled={blocked || amount == null || failed}
              className="min-w-0 space-y-2"
            >
              <legend className="mb-2 font-bold">Forma de pagamento</legend>
              {Object.entries(methods).map(([key, label]) => {
                const Icon = icons[key];
                return (
                  <label
                    key={key}
                    className="flex min-h-12 cursor-pointer items-center gap-3 rounded-control border border-border px-3 py-2 text-sm font-semibold hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-peach has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary"
                  >
                    <Icon aria-hidden size={18} className="shrink-0" />
                    {label}
                    <input
                      type="radio"
                      className="ml-auto size-4 shrink-0 accent-primary"
                      name="paymentMethod"
                      checked={method === key}
                      value={key}
                      onChange={() => {
                        set(key);
                        warn("");
                        ops.clear();
                      }}
                    />
                  </label>
                );
              })}
            </fieldset>
          )}
          {warning && (
            <p role="alert" className="text-danger">
              {warning}
            </p>
          )}
          {ops.error && (
            <p role="alert" className="text-danger">
              {ops.error.text}
            </p>
          )}
          {ops.notice}
        </div>
      </div>
      <div className="sticky -bottom-5 flex flex-wrap justify-end gap-2 border-t border-border bg-surface py-3">
        <button className="customer-btn" disabled={blocked} onClick={close}>
          Cancelar
        </button>
        {!unavailable && !ops.notice && (
          <button
            className="action disabled:opacity-50"
            disabled={
              blocked ||
              (ops.busy && !failed) ||
              (!failed && amount != null && !method)
            }
            onClick={proceed}
          >
            {failed
              ? "Tentar novamente"
              : amount == null
                ? "Atualizar total"
                : reviewing
                  ? "Confirmar pagamento"
                  : "Revisar pagamento"}
          </button>
        )}
      </div>
    </Modal>
  );
}
function History({ o, ops }) {
  return (
    <section className={card}>
      <h2 tabIndex={-1} id="payment-history" className="font-extrabold">
        Histórico de pagamentos
      </h2>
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

const steps = ["WAITING", "IN_PROGRESS", "READY", "DELIVERED"];
function Progress({ o, ops }) {
  const index = steps.indexOf(o.status);
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-extrabold text-heading">Andamento</h2>
          <p className="text-sm text-support">Entrada em {date(o.createdAt)}</p>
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
                    o.vehicle.plate +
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
      {canceled(o) ? (
        <p className="text-sm text-support">Atendimento cancelado</p>
      ) : (
        <>
          <div className="hidden flex-wrap items-center justify-between gap-4 border-t border-border pt-4 lg:flex">
            <ol className="flex flex-1 flex-wrap items-center gap-3 text-sm">
              {steps.map((key, i) => (
                <li
                  key={key}
                  aria-current={i === index ? "step" : undefined}
                  className="flex items-center gap-2 font-semibold text-support"
                >
                  {i === index ? (
                    <Stage o={o} />
                  ) : (
                    <>
                      <span className="grid size-6 place-items-center rounded-full bg-canvas text-xs">
                        {i < index ? (
                          <Check
                            size={16}
                            className="text-success"
                            aria-label="Concluída"
                          />
                        ) : (
                          i + 1
                        )}
                      </span>
                      {stages[key]}
                    </>
                  )}
                </li>
              ))}
            </ol>
            <Next detail o={o} ops={ops} primary={!!o.items.length} />
          </div>
          <p className="text-sm lg:hidden">
            {stages[o.status] ?? o.status}
            {index >= 0 && steps[index + 1] && " → " + stages[steps[index + 1]]}
          </p>
        </>
      )}
    </section>
  );
}
function Identification({ o, ops, closed }) {
  const [notes, set] = useState(null);
  const v = o.vehicle;
  return (
    <section className={card}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold text-support">
            <CarFront size={18} />
            Veículo
          </h2>
          <strong className="mt-2 block text-xl text-heading">{v.plate}</strong>
          <p className="text-sm">
            {[v.brand, v.model].filter(Boolean).join(" ")}
            {v.color && " · " + v.color}
            {v.year && " · " + v.year}
          </p>
        </div>
        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold text-support">
            <UserRound size={18} />
            Cliente
          </h2>
          <strong className="mt-2 block text-lg text-heading">
            {v.customer.name}
          </strong>
          <p className="text-sm">
            {formatPhone(v.customer.phone) || "Telefone não informado"}
          </p>
        </div>
      </div>
      <div className="space-y-2 border-t border-border pt-4">
        <h2 className="text-sm font-bold text-support">Observações</h2>
        {notes == null || closed ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="whitespace-pre-wrap text-sm">
              {o.observations || "Sem observações"}
            </p>
            {!closed && (
              <button
                className="customer-btn"
                onClick={() => set(o.observations ?? "")}
              >
                {o.observations ? "Editar observações" : "Adicionar observação"}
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
      </div>
    </section>
  );
}
export function Detail({ o, ops, refresh, launchCartRef }) {
  const [pay, show] = useState(false);
  const trigger = useRef(null);
  function closePayment() {
    show(false);
    requestAnimationFrame(() => {
      const target = trigger.current?.isConnected
        ? trigger.current
        : document.getElementById("payment-history");
      target?.focus();
    });
  }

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
      className={o.status === "DELIVERED" ? "action" : "customer-btn"}
      disabled={ops.busy}
      onClick={(event) => {
        trigger.current = event.currentTarget;
        ops.clear();
        show(true);
      }}
    >
      Registrar pagamento
    </button>
  );

  const situation = paid(o)
    ? "Pago"
    : o.payments.length
      ? "Sem pagamento ativo"
      : "Sem pagamento registrado";
  return (
    <div className="group/order space-y-4 pb-48 lg:pb-0">
      <Progress o={o} ops={ops} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(270px,1fr)]">
        <div className="min-w-0 space-y-4">
          <Identification o={o} ops={ops} closed={closed} />
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface p-4 text-sm lg:hidden">
            <strong>Financeiro</strong>
            <span>{situation}</span>
          </div>
          <Items
            launchCartRef={launchCartRef}
            o={o}
            ops={ops}
            reason={reason}
          />
        </div>
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-4 lg:max-h-[95dvh] lg:overflow-auto">
          <section className={card + " hidden lg:block"}>
            <h2 className="font-extrabold text-heading">Resumo financeiro</h2>
            <div className="border-t border-border pt-4">
              <p className="text-sm text-support">Total da OS</p>
              <p className="text-2xl font-extrabold">{total(o)}</p>
            </div>
            <p
              className={
                paid(o) ? "font-bold text-success" : "text-sm text-support"
              }
            >
              {situation}
            </p>
            {payment}
          </section>
          {o.payments.length > 0 && <History o={o} ops={ops} />}
        </aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface p-3 group-has-[input:focus]/order:hidden group-has-[textarea:focus]/order:hidden lg:hidden">
        <strong>{total(o)}</strong>
        <Next detail o={o} ops={ops} primary={!!o.items.length} />
        {payment}
      </div>
      {pay && (
        <Payment o={o} ops={ops} refresh={refresh} close={closePayment} />
      )}
    </div>
  );
}
