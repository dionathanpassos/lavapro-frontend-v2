import { useRef } from "react";
import { Search, X, Pencil, Trash2, EllipsisVertical } from "lucide-react";
export function Toolbar({
  label,
  placeholder,
  children,
  term,
  change,
  apply,
  sort,
  order,
  filters,
  reset,
}) {
  const input = useRef(null);
  return (
    <div
      className={`rounded-t-card border-b border-border bg-surface p-3 gap-2 md:gap-4 md:p-5 ${filters ? "grid grid-cols-2 items-end sm:grid-cols-4 xl:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto]" : "sticky top-[60px] z-10 flex flex-col md:flex-row md:items-end lg:top-0"}`}
    >
      <form
        role="search"
        className={filters ? "col-span-full min-w-0 xl:col-span-1" : "flex-1"}
        onSubmit={(e) => {
          e.preventDefault();
          apply(term);
        }}
      >
        <label className="text-sm font-bold" htmlFor="search-record">
          {label}
        </label>
        <div className="mt-1 flex items-center rounded-control border border-support pl-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary forced-colors:focus-within:outline">
          <Search size={18} className="shrink-0 text-support" />
          <input
            id="search-record"
            ref={input}
            className="h-11 min-w-0 flex-1 rounded-r-control bg-transparent px-2 placeholder:text-support focus:outline-0"
            placeholder={placeholder}
            value={term}
            onChange={(e) => change(e.target.value)}
          />
          {term && (
            <button
              type="button"
              aria-label="Limpar busca"
              className="grid size-11 place-items-center hover:text-primary"
              onClick={() => {
                apply("");
                input.current.focus();
              }}
            >
              <X size={18} />
            </button>
          )}
        </div>
      </form>
      {filters}
      {children && (
        <label
          className={
            filters
              ? "block min-w-0 text-sm font-bold"
              : "flex items-center gap-2 text-sm font-bold md:block"
          }
        >
          <span>
            Ordenar<span className="hidden md:inline"> por</span>
          </span>
          <select
            value={sort}
            onChange={(e) => order(e.target.value)}
            className={`block h-11 min-w-0 flex-1 rounded-control border border-border bg-surface px-2 hover:border-primary ${filters ? "mt-1 w-full" : "md:mt-1"}`}
          >
            {children}
          </select>
        </label>
      )}
      {reset && (
        <button
          className={
            children ? "customer-btn" : "customer-btn max-sm:col-span-full"
          }
          onClick={reset}
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}

export function Actions({
  record,
  label = "cliente",
  name,
  actions,
  detail = false,
}) {
  const menu = useRef(null);
  const trigger = useRef(null);
  return (
    <div className="flex justify-end gap-1">
      <button className="customer-btn" onClick={() => actions.edit(record)}>
        <Pencil size={15} className="hidden sm:block" />{" "}
        {detail ? "Editar " + label : "Editar"}
      </button>
      {!record.deletedAt && (
        <>
          <button
            className="customer-btn border-transparent"
            disabled={actions.busy}
            ref={trigger}
            aria-label={"Mais opções de " + name}
            popoverTarget={"options-" + record.id}
            onClick={() => {
              const box = trigger.current.getBoundingClientRect();
              Object.assign(menu.current.style, {
                left: Math.max(8, box.right - 192) + "px",
                top:
                  (box.bottom + 64 > innerHeight
                    ? box.top - 60
                    : box.bottom + 4) + "px",
              });
            }}
          >
            <EllipsisVertical size={18} />
          </button>
          <div
            popover="auto"
            id={"options-" + record.id}
            ref={menu}
            className="fixed inset-auto m-0 w-48 rounded-control border border-border bg-surface p-1 shadow-lg"
          >
            <button
              className="customer-btn w-full border-transparent text-danger"
              onClick={() => {
                menu.current.hidePopover();
                trigger.current.focus();
                actions.remove(record);
              }}
            >
              <Trash2 size={16} />
              Excluir {label}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function Badge({ record }) {
  return record.deletedAt ? (
    <span className="ml-1 inline-block rounded-full bg-canvas px-2 py-1 text-xs font-bold text-danger">
      Excluído
    </span>
  ) : null;
}

export function Pagination({
  data,
  page,
  label = "cliente",
  plural = label + "s",
}) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs text-support md:px-5">
      <span>
        {data.totalElements} {data.totalElements === 1 ? label : plural}
      </span>
      <nav
        aria-label="Paginação"
        className="flex w-full flex-wrap items-center justify-between gap-1 md:w-auto md:gap-4"
      >
        <button
          className="customer-btn"
          disabled={data.first}
          onClick={() => page(data.number - 1)}
        >
          Anterior
        </button>
        <span>
          Página {data.number + 1} de {data.totalPages}
        </span>
        <button
          className="customer-btn"
          disabled={data.last}
          onClick={() => page(data.number + 1)}
        >
          Próxima
        </button>
      </nav>
    </footer>
  );
}
export function Pending({ query, detail = false, label = "Cliente" }) {
  if (query.isError)
    return (
      <div role="alert" className="space-y-4 p-6">
        {detail && query.error.status === 404 ? (
          label + " não encontrado"
        ) : (
          <>
            <p>Não foi possível carregar os dados.</p>
            <button className="customer-btn" onClick={() => query.refetch()}>
              Tentar novamente
            </button>
          </>
        )}
      </div>
    );
  return (
    <div role="status" className="space-y-3 p-5 text-sm text-support">
      {detail ? "Carregando ficha…" : "Buscando…"}
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-12 rounded-control bg-canvas motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}
