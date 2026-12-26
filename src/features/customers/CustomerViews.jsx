import { Actions, Badge, Pagination, Pending } from "../RecordControls";
import { Link } from "react-router-dom";
import { ArrowLeft, CarFront } from "lucide-react";
import { formatPhone } from "../../lib/format";

const date = (value) =>
  value ? value.slice(0, 10).split("-").reverse().join("/") : "—";
const phone = (c) => formatPhone(c.phone) || "—";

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
                    <Badge record={c} />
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
                <Actions record={c} name={c.name} actions={actions} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination data={data} page={page} />
    </>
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
                  <Badge record={c} />
                </h2>
                <p className="mt-1 font-bold">{phone(c)}</p>
              </div>
              <Actions record={c} name={c.name} actions={actions} detail />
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
