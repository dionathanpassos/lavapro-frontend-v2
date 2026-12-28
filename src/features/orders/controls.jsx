import { useLayoutEffect, useRef, useState, useEffect, useId } from "react";
import { useQuery } from "@tanstack/react-query";
import { useOutletContext } from "react-router-dom";
import { X } from "lucide-react";
import { Input } from "../../components/Controls";
import { Pending, Pagination } from "../RecordControls";
import { getCatalog } from "../catalog/api";
import { getVehicles } from "../vehicles/api";
import { formatMoney } from "../../lib/format";

export const stages = {
  WAITING: "Aguardando",
  IN_PROGRESS: "Em andamento",
  READY: "Pronta",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelada",
};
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
export function Stage({ o }) {
  return (
    <span className="inline-flex rounded-full bg-canvas px-3 py-1 text-xs font-bold text-heading">
      {o.deletedAt ? "Cancelada" : (stages[o.status] ?? o.status)}
    </span>
  );
}
export function Next({ o, ops, primary = false }) {
  const next = {
    WAITING: ["start", "Iniciar"],
    IN_PROGRESS: ["finish", "Finalizar"],
    READY: ["deliver", "Entregar"],
  }[o.status];
  if (!next || o.deletedAt) return null;
  return (
    <button
      className={primary ? "action" : "customer-btn"}
      disabled={ops.busy}
      onClick={() =>
        ops.run(
          { id: o.id, action: next[0] },
          next[1] + " · OS #" + o.id + " atualizada",
          next[0] === "deliver"
            ? "Entregar " +
                o.vehicle.plate +
                " a " +
                o.vehicle.customer.name +
                "?"
            : null,
          next[1],
        )
      }
    >
      {next[1]}
    </button>
  );
}
export function Modal({ title, close, children, busy }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="customer-editor m-auto max-h-[90dvh] w-full max-w-lg space-y-4 overflow-y-auto rounded-card bg-surface p-5 text-text shadow-xl backdrop:bg-overlay"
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
export function Picker({ vehicle = false, choose, create, disabled }) {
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
    <fieldset disabled={disabled} className="min-w-0 space-y-2">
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
          <div className="max-h-44 overflow-auto rounded-control border border-border">
            {rows.length ? (
              rows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  className="flex min-h-11 w-full items-center justify-between gap-2 border-b border-border px-3 py-2 text-left text-sm hover:bg-canvas focus-visible:-outline-offset-2"
                  onClick={() => choose(row)}
                >
                  {vehicle ? (
                    <span>
                      <strong>{row.plate}</strong> ·{" "}
                      {[row.model, row.color, row.customer.name]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  ) : (
                    <>
                      <span>{row.name}</span>
                      <strong className="shrink-0">
                        {formatMoney(row.price)}
                      </strong>
                    </>
                  )}
                </button>
              ))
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
