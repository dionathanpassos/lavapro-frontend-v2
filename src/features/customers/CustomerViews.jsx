import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  EllipsisVertical,
  Pencil,
  Trash2,
  ArrowLeft,
  CarFront,
} from "lucide-react";
import { formatPhone } from "../../lib/format";

const date = (value) =>
  value ? value.slice(0, 10).split("-").reverse().join("/") : "—";
const phone = (c) => formatPhone(c.phone) || "—";

function Actions({ customer, actions, detail = false }) {
  const menu = useRef(null);
  const trigger = useRef(null);
  return (
    <div className="flex justify-end gap-1">
      <button className="customer-btn" onClick={() => actions.edit(customer)}>
        <Pencil size={15} className="hidden sm:block" />{" "}
        {detail ? "Editar cliente" : "Editar"}
      </button>
      {!customer.deletedAt && (
        <>
          <button
            className="customer-btn border-transparent"
            disabled={actions.busy}
            ref={trigger}
            aria-label={"Mais opções de " + customer.name}
            popoverTarget={"options-" + customer.id}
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
            id={"options-" + customer.id}
            ref={menu}
            className="fixed inset-auto m-0 w-48 rounded-control border border-border bg-surface p-1 shadow-lg"
          >
            <button
              className="customer-btn w-full border-transparent text-danger"
              onClick={() => {
                menu.current.hidePopover();
                trigger.current.focus();
                actions.remove(customer);
              }}
            >
              <Trash2 size={16} />
              Excluir cliente
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Badge({ customer }) {
  return customer.deletedAt ? (
    <span className="ml-1 inline-block rounded-full bg-canvas px-2 py-1 text-xs font-bold text-danger">
      Excluído
    </span>
  ) : null;
}

export function Results({ data, actions, remember, page }) {
  return (
    <>
      <table className="customer-table">
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Telefone</th>
            <th>Cadastro</th>
            <th className="text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {data.content.map((c) => (
            <tr key={c.id}>
              <td className="min-w-0 flex-1">
                <Link
                  id={"client-" + c.id}
                  to={"/customers/" + c.id}
                  onClick={remember}
                  className="flex min-h-11 items-center gap-3 font-extrabold text-heading hover:text-primary hover:underline"
                >
                  <span
                    aria-hidden
                    className="hidden size-9 shrink-0 place-items-center rounded-full bg-peach text-xs uppercase text-primary md:grid"
                  >
                    {c.name.slice(0, 2)}
                  </span>
                  <span>
                    {c.name}
                    <Badge customer={c} />
                    <span className="block text-xs font-medium text-support md:hidden">
                      {phone(c)}
                    </span>
                  </span>
                </Link>
              </td>
              <td className="hidden whitespace-nowrap md:table-cell">
                {phone(c)}
              </td>
              <td className="hidden md:table-cell">{date(c.createdAt)}</td>
              <td>
                <Actions customer={c} actions={actions} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <footer className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs text-support md:px-5">
        <span>
          {data.totalElements}{" "}
          {data.totalElements === 1 ? "cliente" : "clientes"}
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
    </>
  );
}

export function Pending({ query, detail = false }) {
  if (query.isError)
    return (
      <div role="alert" className="space-y-4 p-6">
        {detail && query.error.status === 404 ? (
          "Cliente não encontrado"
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

export function Profile({ query, actions }) {
  const c = query.data;
  return (
    <>
      <Link id="return-list" className="customer-btn" to="/customers" replace>
        <ArrowLeft size={16} />
        Voltar para clientes
      </Link>
      {!c || query.isError ? (
        <Pending query={query} detail />
      ) : (
        <>
          <section className="rounded-card border border-border bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-heading">
                  {c.name}
                  <Badge customer={c} />
                </h2>
                <p className="mt-1 font-bold">{phone(c)}</p>
              </div>
              <Actions customer={c} actions={actions} detail />
            </div>
            <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-4 text-sm text-support">
              <span>Cadastro {date(c.createdAt)}</span>
              <span>Última atualização {date(c.updatedAt)}</span>
            </div>
          </section>
          <section className="rounded-card border border-border bg-surface">
            <h2 className="flex items-center gap-2 p-5 text-lg font-extrabold text-heading">
              <CarFront size={20} />
              Veículos
            </h2>
            {!c.vehicles.length ? (
              <p className="px-5 pb-5 text-sm text-support">
                Nenhum veículo cadastrado
              </p>
            ) : (
              <table className="customer-table">
                <thead>
                  <tr>
                    {["Placa", "Marca", "Modelo", "Cor", "Ano"].map((t) => (
                      <th key={t}>{t}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {c.vehicles.map((v) => (
                    <tr
                      key={v.id}
                      className="max-md:flex-col max-md:!items-start"
                    >
                      <td className="font-extrabold text-heading">{v.plate}</td>
                      {Object.entries({
                        Marca: v.brand,
                        Modelo: v.model,
                        Cor: v.color,
                        Ano: v.year,
                      }).map(([key, value]) => (
                        <td key={key}>
                          <span className="text-support md:hidden">{key} </span>
                          {value || "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </>
  );
}
