import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useOutletContext } from "react-router-dom";
import { ListFilter, Search, X } from "lucide-react";
import { getOrders, getOrdersDataset } from "./api";
import { field } from "./controls";
import {
  PAYMENT_FILTER_MAX_ORDERS,
  PAYMENT_FILTER_TOO_LARGE,
  filterOrdersByPayment,
} from "./paymentFilter";

const stages = [
  ["", "Todas"],
  ["WAITING", "Aguardando"],
  ["IN_PROGRESS", "Em andamento"],
  ["READY", "Prontas"],
  ["DELIVERED", "Entregues"],
  ["CANCELLED", "Canceladas"],
];
const periods = [
  ["", "Todo o período"],
  ["today", "Hoje"],
  ["week", "Últimos 7 dias"],
  ["month", "Este mês"],
  ["custom", "Personalizado"],
];
const paymentOptions = [
  ["", "Todos"],
  ["unpaid", "Não pago"],
  ["paid", "Pago"],
];
const empty = { period: "", startDate: "", endDate: "", payment: "" };
const media = window.matchMedia("(width < 48rem)");
function subscribe(update) {
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
/** Ativa as consultas de contagem apenas no layout dos cartões. */
export function useMobileOrders() {
  return useSyncExternalStore(subscribe, () => media.matches);
}

function day(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
function range(period) {
  if (!period || period === "custom") return { ...empty, period };
  const now = new Date();
  const endDate = day(now);
  if (period === "week") now.setDate(now.getDate() - 6);
  if (period === "month") now.setDate(1);
  return { period, startDate: day(now), endDate };
}

function countKey(scope, { term, status, startDate, endDate }) {
  return ["order-count", scope, term, status, startDate, endDate];
}
function countOptions({ scope, token }, filters, enabled) {
  return {
    queryKey: countKey(scope, filters),
    enabled,
    staleTime: 30000,
    gcTime: 60000,
    retry: false,
    refetchOnWindowFocus: false,
    queryFn: async ({ signal }) =>
      (await getOrders(token, null, { ...filters, number: 0, size: 1 }, signal))
        .totalElements,
  };
}

/** Chave e opções compartilhadas entre a prévia do painel e a lista filtrada por pagamento. */
export function paymentDatasetOptions({ scope, token }, filters, enabled) {
  return {
    queryKey: [
      "order-payment-dataset",
      scope,
      filters.term || "",
      filters.startDate || "",
      filters.endDate || "",
    ],
    enabled,
    staleTime: 30000,
    gcTime: 60000,
    retry: false,
    refetchOnWindowFocus: false,
    queryFn: ({ signal }) => getOrdersDataset(token, filters, signal),
  };
}

function Choice({ selected, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full border px-3 text-sm font-bold focus-visible:-outline-offset-4 ${selected ? "border-sidebar bg-sidebar text-surface" : "border-border bg-surface text-text hover:border-support"}`}
    >
      {children}
    </button>
  );
}

function Sheet({ context, filters, close, apply, total, paused }) {
  const ref = useRef(null);
  const [draft, set] = useState(() => ({
    ...empty,
    period:
      filters.period || (filters.startDate || filters.endDate ? "custom" : ""),
    startDate: filters.startDate || "",
    endDate: filters.endDate || "",
    payment: filters.payment || "",
  }));
  const { period, startDate, endDate, payment } = draft;
  const error =
    period === "custom" &&
    (!startDate || !endDate
      ? "Informe as duas datas."
      : startDate > endDate
        ? "A data inicial deve ser igual ou anterior à final."
        : null);
  const samePeriod =
    startDate === filters.startDate && endDate === filters.endDate;
  const samePayment = payment === (filters.payment || "");
  const same = samePeriod && samePayment;
  const serverCountQuery = useQuery(
    countOptions(
      context,
      { ...filters, startDate, endDate },
      !paused && !error && !payment && !same,
    ),
  );
  const paymentQuery = useQuery(
    paymentDatasetOptions(
      context,
      { term: filters.term, startDate, endDate },
      !paused && !error && !!payment,
    ),
  );
  const paymentTooLarge =
    payment && paymentQuery.error?.code === PAYMENT_FILTER_TOO_LARGE;
  const paymentPreview =
    payment && paymentQuery.isSuccess
      ? filterOrdersByPayment(paymentQuery.data, payment, filters.status)
      : null;
  const count =
    paused || error
      ? null
      : payment
        ? paymentQuery.isError
          ? null
          : (paymentPreview?.totalElements ?? null)
        : same
          ? total
          : serverCountQuery.isError
            ? null
            : serverCountQuery.data;
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="order-filters"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      className="customer-editor fixed inset-x-0 bottom-0 top-auto mx-auto w-full max-w-none rounded-t-3xl bg-surface text-text backdrop:bg-overlay"
    >
      <form
        className="flex max-h-[88dvh] flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          if (!error && !paymentTooLarge) apply(draft);
        }}
      >
        <header className="flex items-center gap-2 px-4 pt-3">
          <h2 id="order-filters" className="mr-auto text-xl font-extrabold">
            Filtros
          </h2>
          <button
            type="button"
            className="min-h-11 px-2 font-bold text-primary"
            onClick={() => set(empty)}
          >
            Limpar
          </button>
          <button
            type="button"
            className="grid size-11 place-items-center"
            aria-label="Fechar filtros"
            onClick={close}
          >
            <X size={20} />
          </button>
        </header>
        <div className="space-y-5 overflow-y-auto overscroll-contain p-4">
          <fieldset className="min-w-0">
            <legend className="mb-2 font-extrabold">Período de abertura</legend>
            <div className="flex flex-wrap gap-2">
              {periods.map(([key, label]) => (
                <Choice
                  key={key}
                  selected={period === key}
                  onClick={() => {
                    if (period !== key) set({ ...range(key), payment });
                  }}
                >
                  {label}
                </Choice>
              ))}
            </div>
            {period === "custom" && (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {["startDate", "endDate"].map((key, i) => (
                    <label key={key} className="min-w-0 text-sm font-bold">
                      {i ? "Até" : "De"}
                      <input
                        type="date"
                        required
                        className={field}
                        value={draft[key]}
                        onChange={(e) =>
                          set({ ...draft, [key]: e.target.value })
                        }
                      />
                    </label>
                  ))}
                </div>
                {error && (
                  <p role="status" className="mt-2 text-sm text-danger">
                    {error}
                  </p>
                )}
              </>
            )}
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="mb-2 font-extrabold">Pagamento</legend>
            <div className="flex flex-wrap gap-2">
              {paymentOptions.map(([key, label]) => (
                <Choice
                  key={key}
                  selected={payment === key}
                  onClick={() => {
                    if (payment !== key) set({ ...draft, payment: key });
                  }}
                >
                  {label}
                </Choice>
              ))}
            </div>
            {payment && paymentQuery.isFetching && (
              <p role="status" className="mt-2 text-sm text-support">
                Conferindo pagamento das ordens do período...
              </p>
            )}
            {paymentTooLarge && (
              <p role="alert" className="mt-2 text-sm text-danger">
                Este período tem {paymentQuery.error.total} OS (limite:{" "}
                {PAYMENT_FILTER_MAX_ORDERS}). Selecione um intervalo menor para
                filtrar por pagamento.
              </p>
            )}
            {payment && paymentQuery.isError && !paymentTooLarge && (
              <p role="alert" className="mt-2 text-sm text-danger">
                {paymentQuery.error?.message ||
                  "Não foi possível conferir o pagamento agora."}
              </p>
            )}
            {paymentPreview?.unknownTotal > 0 && (
              <p role="status" className="mt-2 text-sm text-support">
                {paymentPreview.unknownTotal}{" "}
                {paymentPreview.unknownTotal === 1
                  ? "OS sem informação de pagamento fica fora deste filtro."
                  : "OS sem informação de pagamento ficam fora deste filtro."}
              </p>
            )}
          </fieldset>
        </div>
        <footer className="border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            className="action w-full disabled:opacity-50"
            disabled={!!error || !!paymentTooLarge}
            aria-live="polite"
          >
            {count == null
              ? "Aplicar filtros"
              : `Ver ${count} ${count === 1 ? "ordem" : "ordens"}`}
          </button>
        </footer>
      </form>
    </dialog>
  );
}

export function MobileFilters({
  filters,
  term,
  change,
  apply,
  list,
  scope,
  revision,
  paused,
  stageCounts,
}) {
  const [open, show] = useState(false);
  const strip = useRef(null);
  const { token } = useOutletContext();
  const scoped = scope + ":" + revision;
  const context = { scope: scoped, token };
  const client = useQueryClient();
  const total = list.isSuccess && !paused ? list.data.totalElements : null;
  const useServerCounts = !paused && !filters.payment;
  const counts = useQueries({
    queries: stages.map(([status]) =>
      countOptions(
        context,
        { ...filters, status },
        useServerCounts && status !== filters.status,
      ),
    ),
  });
  useEffect(() => {
    if (total != null && !filters.payment)
      client.setQueryData(countKey(scoped, filters), total);
  }, [total, scoped, filters, client]);
  useLayoutEffect(() => {
    const row = strip.current;
    const selected = row.querySelector('[aria-pressed="true"]');
    if (selected)
      row.scrollLeft =
        selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2;
  }, [filters.status]);
  const periodActive = !!(filters.startDate || filters.endDate);
  const paymentActive = !!filters.payment;
  const activeCount = Number(periodActive) + Number(paymentActive);
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-control border border-border bg-surface px-3 text-support focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
          <Search size={18} className="shrink-0" aria-hidden />
          <input
            type="search"
            aria-label="Buscar OS"
            placeholder="Nome ou placa"
            className="h-11 min-w-0 flex-1 bg-transparent text-text placeholder:text-support focus:outline-none"
            value={term}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <button
          className="customer-btn relative"
          aria-label={
            activeCount
              ? `Filtros, ${activeCount} ${activeCount === 1 ? "filtro ativo" : "filtros ativos"}`
              : "Filtros"
          }
          aria-haspopup="dialog"
          onClick={() => show(true)}
        >
          <ListFilter size={20} />
          {activeCount > 0 && (
            <span className="absolute -right-1 -top-2 grid size-5 place-items-center rounded-full bg-primary text-xs text-surface">
              {activeCount}
            </span>
          )}
        </button>
      </div>
      <div
        ref={strip}
        role="group"
        aria-label="Etapa"
        className="relative flex gap-2 overflow-x-auto pb-1"
      >
        {stages.map(([status, label], i) => {
          const selected = status === filters.status;
          const query = counts[i];
          const count = paused
            ? null
            : filters.payment
              ? (stageCounts?.[status] ?? null)
              : selected
                ? total
                : query.isError
                  ? null
                  : query.data;
          return (
            <Choice
              key={status}
              selected={selected}
              onClick={() => apply(term, { status })}
            >
              {label}{" "}
              <span className="ml-1 tabular-nums opacity-80">
                {count ?? "—"}
              </span>
            </Choice>
          );
        })}
      </div>
      {open && (
        <Sheet
          context={context}
          filters={filters}
          paused={paused}
          total={total}
          close={() => show(false)}
          apply={(draft) => {
            show(false);
            apply(term, draft);
          }}
        />
      )}
    </div>
  );
}
