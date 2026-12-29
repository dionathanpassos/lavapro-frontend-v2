import { useLayoutEffect, useRef, useState, useEffect, useId } from "react";
import { useQuery } from "@tanstack/react-query";
import { useOutletContext } from "react-router-dom";
import { Play, Square, Truck, X } from "lucide-react";
import { Input } from "../../components/Controls";
import { Pending, Pagination } from "../RecordControls";
import { getCatalog } from "../catalog/api";
import { getVehicles } from "../vehicles/api";
import { formatMoney } from "../../lib/format";

export const date = (value) =>
  new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
export const total = (o) =>
  o.totalAmount == null ? "Total não informado" : formatMoney(o.totalAmount);
export const card =
  "rounded-card border border-border bg-surface p-4 sm:p-5 space-y-4 min-w-0";
export const field =
  "block mt-1 rounded-control bg-surface border border-support min-h-11 w-full min-w-0 px-2 text-base font-medium";
export function Next({ o, ops, primary = false, detail = false }) {
  const next = {
    WAITING: ["start", "Iniciar", Play, "Iniciar serviço", "progress"],
    IN_PROGRESS: ["finish", "Finalizar", Square, "Finalizar serviço", "ready"],
    READY: ["deliver", "Entregar", Truck, "Entregar veículo", "delivered"],
  }[o.status];
  if (!next || o.deletedAt) return null;
  const [action, label, Icon, description, tone] = next;
  return (
    <button
      className={
        detail
          ? primary
            ? "action"
            : "customer-btn whitespace-nowrap"
          : "customer-btn w-[120px] whitespace-nowrap transition-colors enabled:hover:border-current focus-visible:outline-current"
      }
      style={
        detail
          ? undefined
          : {
              color: `var(--order-${tone})`,
              backgroundColor: `var(--order-${tone}-bg)`,
            }
      }
      aria-label={detail ? undefined : label + " OS #" + o.id}
      disabled={ops.busy}
      onClick={() =>
        ops.run(
          { id: o.id, action },
          label + " · OS #" + o.id + " atualizada",
          action === "deliver"
            ? "Entregar " +
                o.vehicle.plate +
                " a " +
                o.vehicle.customer.name +
                "?"
            : null,
          label,
        )
      }
    >
      {!detail && <Icon size={16} aria-hidden />}
      {detail ? description : label}
    </button>
  );
}
export function Modal({ title, close, children, busy, wide = false }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`customer-editor m-auto max-h-[90dvh] w-full space-y-4 overflow-y-auto bg-surface p-5 text-text shadow-xl backdrop:bg-overlay ${wide ? "max-w-[680px] rounded-2xl" : "max-w-lg rounded-card"}`}
      aria-labelledby="os-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-heading" id="os-title">
          {title}
        </h2>
        <button
          className="customer-btn"
          aria-label="Fechar"
          disabled={busy}
          onClick={close}
        >
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Picker({
  vehicle = false,
  choose,
  create,
  disabled,
  renderRow,
}) {
  const [term, set] = useState("");
  const [search, filter] = useState({ term: "", number: 0 });
  const { token, logout } = useOutletContext();
  const scope = useId();
  const waiting = term.trim() !== search.term;
  useEffect(() => {
    if (!waiting) return;
    const t = setTimeout(() => filter({ term: term.trim(), number: 0 }), 300);
    return () => clearTimeout(t);
  }, [waiting, term]);
  const query = useQuery({
    queryKey: [scope, search],
    enabled: !waiting,
    retry: false,
    gcTime: 0,
    queryFn: ({ signal }) =>
      vehicle
        ? getVehicles(token, null, search, signal)
        : getCatalog(
            token,
            null,
            { ...search, status: "true", sort: "name,ASC" },
            signal,
          ),
  });
  useEffect(() => {
    if (query.error?.status === 401) logout();
  }, [query.error, logout]);
  const rows = query.data?.content.filter((row) =>
    vehicle ? !row.deletedAt : row.active,
  );
  return (
    <fieldset
      disabled={disabled}
      className={
        vehicle
          ? "min-w-0 space-y-2"
          : "flex h-full min-h-0 min-w-0 flex-col gap-3"
      }
      onKeyDown={(e) => {
        if (
          vehicle ||
          !["ArrowDown", "ArrowUp", "Enter"].includes(e.key) ||
          e.nativeEvent.isComposing
        )
          return;
        const buttons = [...e.currentTarget.querySelectorAll("[data-choice]")];
        const index = buttons.indexOf(e.target);
        if (index < 0 && e.target.id !== "catalogSearch") return;
        if (e.key === "Enter" && index >= 0) return;
        e.preventDefault();
        if (e.key === "Enter") {
          if (!e.repeat) buttons[0]?.click();
          return;
        }
        const next = index + (e.key === "ArrowDown" ? 1 : -1);
        if (next < 0) e.currentTarget.querySelector("input").focus();
        else buttons[next]?.focus();
      }}
    >
      <Input
        name={vehicle ? "plateSearch" : "catalogSearch"}
        label={
          vehicle ? "Buscar veículo pela placa" : "Buscar produto ou serviço"
        }
        placeholder={vehicle ? "Digite a placa" : "Nome do item"}
        value={term}
        onChange={(e) => set(e.target.value)}
      />
      {waiting || query.isPending || query.isError ? (
        <Pending query={waiting ? {} : query} />
      ) : (
        <>
          <div
            className={
              (vehicle ? "max-h-44" : "min-h-0 flex-1") +
              " overflow-auto rounded-control border border-border"
            }
          >
            {rows.length ? (
              rows.map((row) =>
                renderRow ? (
                  renderRow(row)
                ) : (
                  <button
                    key={row.id}
                    type="button"
                    className="flex min-h-11 w-full items-center justify-between gap-2 border-b border-border px-3 py-2 text-left text-sm hover:bg-canvas focus-visible:-outline-offset-2"
                    onClick={() => choose(row)}
                  >
                    <span>
                      <strong>{row.plate}</strong> ·{" "}
                      {[row.model, row.color, row.customer.name]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </button>
                ),
              )
            ) : (
              <p className="p-3">Nenhum resultado nesta página.</p>
            )}
          </div>
          {query.data.totalPages > 1 && (
            <Pagination
              data={query.data}
              label={vehicle ? "veículo" : "item"}
              plural={vehicle ? "veículos" : "itens"}
              page={(number) => filter({ ...search, number })}
            />
          )}
          {create && (
            <button type="button" className="customer-btn" onClick={create}>
              Cadastrar veículo
            </button>
          )}
        </>
      )}
    </fieldset>
  );
}
