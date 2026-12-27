import { Link } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { Pagination, Pending } from "../RecordControls";
import { formatMoney } from "../../lib/format";

const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});
const types = { SERVICE: "Serviço", PRODUCT: "Produto" };

function Status({ item, actions }) {
  return (
    <button
      role="switch"
      aria-checked={item.active}
      aria-label={"Disponibilidade de " + item.name}
      disabled={actions.busy}
      onClick={() => actions.toggle(item)}
      className="flex min-h-11 flex-col items-center justify-center gap-1 rounded-control text-xs font-bold hover:underline disabled:opacity-60 sm:flex-row sm:gap-2"
    >
      <span
        className={`flex h-6 w-11 items-center rounded-full p-1 ${item.active ? "justify-end bg-success" : "bg-support"}`}
      >
        <span className="size-4 rounded-full bg-surface" />
      </span>
      <span className={item.active ? "text-success" : "text-support"}>
        {item.active ? "Ativo" : "Inativo"}
      </span>
    </button>
  );
}
function Edit({ item, actions }) {
  return (
    <button
      className="customer-btn"
      aria-label={"Editar " + item.name}
      disabled={actions.busy}
      onClick={() => actions.edit(item)}
    >
      <Pencil size={16} />
      <span className="hidden xl:inline">Editar</span>
    </button>
  );
}
export function Results({ data, actions, page }) {
  return (
    <>
      <table className="customer-table">
        <thead>
          <tr>
            <th className="hidden xl:table-cell">ID</th>
            <th>Nome</th>
            <th>Tipo</th>
            <th>Cadastrado em</th>
            <th>Preço</th>
            <th>Status</th>
            <th className="text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {data.content.map((item) => (
            <tr key={item.id}>
              <td className="hidden xl:table-cell">#{item.id}</td>
              <td className="min-w-0 flex-1">
                <Link
                  to={"/service-catalogs/" + item.id}
                  className="flex min-h-11 flex-col justify-center font-extrabold text-primary hover:underline"
                >
                  {item.name}
                  <span className="text-xs font-medium text-support xl:hidden">
                    #{item.id}
                    <span className="md:hidden">
                      {" "}
                      · {types[item.type]} ·{" "}
                      {date.format(new Date(item.createdAt))}
                    </span>
                  </span>
                </Link>
                <span className="font-bold text-heading md:hidden">
                  {formatMoney(item.price)}
                </span>
              </td>
              <td className="hidden md:table-cell">{types[item.type]}</td>
              <td className="hidden md:table-cell">
                {date.format(new Date(item.createdAt))}
              </td>
              <td className="hidden whitespace-nowrap font-bold text-heading md:table-cell">
                {formatMoney(item.price)}
              </td>
              <td>
                <Status item={item} actions={actions} />
              </td>
              <td className="text-right">
                <Edit item={item} actions={actions} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination data={data} page={page} label="item" plural="itens" />
    </>
  );
}

export function Profile({ query, actions }) {
  const item = query.data;
  return (
    <>
      <Link id="return-list" to="/service-catalogs" className="customer-btn">
        <ArrowLeft size={16} />
        Voltar à lista
      </Link>
      <section className="space-y-5 rounded-card border border-border bg-surface p-5">
        {!item || query.isError ? (
          <Pending query={query} detail label="Item" />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm text-support">
                  {types[item.type]} #{item.id}
                </p>
                <h2 className="text-xl font-extrabold text-heading">
                  {item.name}
                </h2>
              </div>
              <div className="flex items-center gap-4">
                <Status item={item} actions={actions} />
                <Edit item={item} actions={actions} />
              </div>
            </div>
            <dl className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-support">Preço</dt>
                <dd className="font-bold">{formatMoney(item.price)}</dd>
              </div>
              <div>
                <dt className="text-sm text-support">Cadastrado em</dt>
                <dd>{date.format(new Date(item.createdAt))}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm text-support">Descrição</dt>
                <dd className="whitespace-pre-wrap">
                  {item.description || "Sem descrição"}
                </dd>
              </div>
            </dl>
          </>
        )}
      </section>
    </>
  );
}
