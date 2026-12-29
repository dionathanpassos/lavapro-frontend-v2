import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Minus, Plus, Trash2, X } from "lucide-react";
import { formatMoney } from "../../lib/format";
import { Picker, total } from "./controls";

function Line({ item, save, busy, feedback }) {
  const [invalid, setInvalid] = useState(false);
  const input = useRef(null);
  function update(value) {
    const quantity = Number(value);
    input.current.value = item.quantity;
    if (
      !/^\d+$/.test(String(value)) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    if (quantity !== item.quantity) save(item, quantity);
  }
  return (
    <li className="space-y-2 border-b border-border py-3 text-sm focus-within:bg-canvas">
      <div className="flex justify-between gap-2">
        <strong>{item.serviceName}</strong>
        <strong className="shrink-0">{formatMoney(item.totalPrice)}</strong>
      </div>
      <p className="text-support">{formatMoney(item.unitPrice)} por unidade</p>
      <div className="flex flex-wrap items-center gap-1">
        <button
          className="customer-btn"
          aria-label={"Diminuir " + item.serviceName}
          disabled={item.quantity <= 1}
          aria-disabled={busy}
          onClick={() => update(item.quantity - 1)}
        >
          <Minus size={16} />
        </button>
        <input
          id={"quantity-" + item.id}
          ref={input}
          key={item.quantity}
          className="h-11 w-16 rounded-control border border-support text-center font-bold"
          aria-label={"Quantidade de " + item.serviceName}
          type="text"
          inputMode="numeric"
          defaultValue={item.quantity}
          readOnly={busy}
          onFocus={(e) => e.target.select()}
          onBlur={(e) => {
            if (!busy) update(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.currentTarget.blur();
            }
            if (
              e.key === "Escape" &&
              e.currentTarget.value !== String(item.quantity)
            ) {
              e.preventDefault();
              e.currentTarget.value = item.quantity;
            }
          }}
        />
        <button
          className="customer-btn"
          aria-label={"Aumentar " + item.serviceName}
          aria-disabled={busy}
          onClick={() => update(item.quantity + 1)}
        >
          <Plus size={16} />
        </button>
        <button
          className="customer-btn ml-auto text-danger"
          aria-label={"Remover " + item.serviceName}
          aria-disabled={busy}
          onClick={() => save(item, null)}
        >
          <Trash2 size={17} />
        </button>
      </div>
      {invalid && (
        <p role="alert" className="text-danger">
          Informe uma quantidade inteira maior que zero.
        </p>
      )}
      {feedback}
    </li>
  );
}

export function OrderCart({ o, ops, initial, close }) {
  const dialog = useRef(null);
  const lock = useRef(false);
  const [review, show] = useState(initial != null);
  const [pending, setPending] = useState(null);
  const [last, setLast] = useState(null);
  const busy = ops.busy || !!pending;
  const count = o.items.length;
  function focusLine(id) {
    show(true);
    requestAnimationFrame(() =>
      document.getElementById("quantity-" + id)?.focus(),
    );
  }
  useLayoutEffect(() => {
    const node = dialog.current;
    const viewport = window.visualViewport;
    function resize() {
      node.style.setProperty(
        "--cart-height",
        (viewport?.height ?? window.innerHeight) + "px",
      );
    }
    resize();
    viewport?.addEventListener("resize", resize);
    node.showModal();
    node
      .querySelector(
        initial == null ? "#catalogSearch" : "#quantity-" + initial,
      )
      ?.focus();
    return () => {
      viewport?.removeEventListener("resize", resize);
      node.close();
    };
  }, [initial]);
  function finish() {
    if (!lock.current) close();
  }
  async function send(key, name, input, message) {
    if (busy || lock.current) return;
    lock.current = true;
    setPending(key);
    setLast({ key, name });
    try {
      await ops.run(
        input,
        message,
        input.action === "remove"
          ? "Remover " + name + " da OS #" + o.id + "?"
          : null,
        "Remover",
      );
    } finally {
      lock.current = false;
      setPending(null);
    }
  }
  function save(item, quantity) {
    const remove = quantity === null;
    return send(
      "line-" + item.id,
      item.serviceName,
      {
        action: remove ? "remove" : "edit",
        target: item.id,
        values: remove ? undefined : { quantity },
      },
      remove ? "Item removido" : "Quantidade atualizada",
    );
  }
  function feedback(key) {
    if (pending === key)
      return (
        <span role="status" className="text-sm text-support">
          Salvando…
        </span>
      );
    if (!ops.notice && last?.key === key && ops.error)
      return (
        <span role="alert" className="block text-sm text-danger">
          {ops.error.fields?.quantity ??
            ops.error.fields?.serviceCatalogId ??
            ops.error.text}
        </span>
      );
  }
  function choice(row) {
    const existing = o.items.find((item) => item.serviceCatalogId === row.id);
    const key = "catalog-" + row.id;
    return (
      <button
        type="button"
        data-choice
        key={row.id}
        aria-disabled={!existing && busy}
        className="flex min-h-14 w-full items-center gap-3 border-b border-border p-3 text-left text-sm hover:bg-canvas focus-visible:-outline-offset-2"
        onClick={() => {
          if (existing) return focusLine(existing.id);
          send(
            key,
            row.name,
            {
              action: "add",
              id: o.id,
              values: { serviceCatalogId: row.id, quantity: 1 },
            },
            "Item adicionado",
          );
        }}
      >
        <span className="min-w-0 flex-1 font-semibold">
          {row.name}
          {existing && (
            <span className="block text-xs text-support">Ver quantidade</span>
          )}
          {feedback(key)}
        </span>
        <strong>{formatMoney(row.price)}</strong>
        <span className="grid size-8 shrink-0 place-items-center rounded-control bg-peach text-primary">
          {existing ? (
            <ArrowRight size={18} aria-label="Ver item" />
          ) : (
            <Plus size={18} aria-label="Adicionar uma unidade" />
          )}
        </span>
      </button>
    );
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="cart-title"
      onCancel={(e) => {
        e.preventDefault();
        finish();
      }}
      className="customer-editor m-auto h-[var(--cart-height)] max-h-none w-full max-w-none overflow-hidden bg-surface text-text shadow-xl backdrop:bg-overlay md:h-[min(90dvh,820px)] md:w-[94vw] md:max-w-6xl md:rounded-2xl"
    >
      <div className="flex h-full flex-col [overflow-wrap:anywhere]">
        <header className="flex items-start justify-between gap-2 border-b border-border p-4 md:px-6">
          <div>
            <h2
              id="cart-title"
              className="text-lg font-extrabold text-heading md:text-xl"
            >
              Adicionar produtos e serviços
            </h2>
            <p className="max-h-16 overflow-auto text-sm text-support">
              OS #{o.id} · {o.vehicle.plate} · {o.vehicle.customer.name}
            </p>
          </div>
          <button
            className="customer-btn"
            aria-label="Fechar lançamento"
            disabled={!!pending}
            onClick={finish}
          >
            <X size={18} />
          </button>
        </header>
        <div className="grid min-h-0 flex-1 grid-rows-1 md:grid-cols-[3fr_2fr]">
          <div
            className={`min-h-0 min-w-0 overflow-auto p-4 md:block md:p-6 ${review ? "hidden" : ""}`}
          >
            <Picker renderRow={choice} />
          </div>
          <section
            className={`min-h-0 min-w-0 overflow-auto border-border p-4 md:block md:border-l md:p-6 ${review ? "" : "hidden"}`}
          >
            <h3 className="font-extrabold text-heading">
              Itens da OS ({count})
            </h3>
            {count ? (
              <ul>
                {o.items.map((item) => (
                  <Line
                    key={item.id}
                    item={item}
                    save={save}
                    busy={busy}
                    feedback={feedback("line-" + item.id)}
                  />
                ))}
              </ul>
            ) : (
              <p className="py-4 text-sm text-support">
                Escolha um produto ou serviço no catálogo.
              </p>
            )}
          </section>
        </div>
        <footer className="max-h-[45%] space-y-2 overflow-auto border-t border-border bg-surface p-4 md:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm text-support" role="status">
              {ops.notice ? null : pending ? (
                "Salvando " + last.name + "…"
              ) : last && ops.error ? (
                <span className="text-danger">
                  {last.name} · {ops.error.text}
                </span>
              ) : (
                "Itens salvos automaticamente"
              )}
            </div>
            <strong className="text-lg text-heading">
              {o.totalAmount != null && "Total · "}
              {total(o)}
            </strong>
          </div>
          {ops.notice}
          <div className="flex flex-wrap justify-end gap-2">
            <button
              className="customer-btn md:hidden"
              onClick={() => {
                show(!review);
                if (review)
                  requestAnimationFrame(() =>
                    document.getElementById("catalogSearch")?.focus(),
                  );
              }}
            >
              {review ? "Continuar adicionando" : "Ver itens (" + count + ")"}
            </button>
            <button
              className={`action disabled:opacity-50 ${count && !review ? "hidden md:inline-flex" : ""}`}
              disabled={!!pending}
              onClick={finish}
            >
              {count ? "Concluir lançamento" : "Adicionar depois"}
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
