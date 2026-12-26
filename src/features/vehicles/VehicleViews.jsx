import { Link } from "react-router-dom";
import { ArrowLeft, CarFront } from "lucide-react";
import { Actions, Badge, Pagination, Pending } from "../RecordControls";
import { formatPhone } from "../../lib/format";

function VehicleActions({ vehicle, actions, detail }) {
  return vehicle.deletedAt ? null : (
    <Actions
      record={vehicle}
      label="veículo"
      name={vehicle.plate}
      actions={actions}
      detail={detail}
    />
  );
}
export function Results({ data, actions, remember, page }) {
  return (
    <>
      <table className="customer-table">
        <thead>
          <tr>
            <th>Veículo</th>
            <th>Cor / Ano</th>
            <th>Cliente</th>
            <th className="text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {data.content.map((v) => (
            <tr key={v.id}>
              <td className="min-w-0 flex-1">
                <Link
                  id={"vehicle-" + v.id}
                  to={"/vehicles/" + v.id}
                  onClick={remember}
                  className="flex min-h-11 items-center gap-3 font-extrabold text-heading hover:text-primary hover:underline"
                >
                  <span className="hidden size-9 shrink-0 place-items-center rounded-full bg-peach text-primary md:grid">
                    <CarFront size={18} />
                  </span>
                  <span>
                    {v.plate}
                    <Badge record={v} />
                    <span className="block font-medium">
                      {v.brand} {v.model}
                    </span>
                    <span className="block text-xs font-medium text-support md:hidden">
                      {[v.color, v.year, v.customer.name]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                </Link>
              </td>
              <td className="hidden md:table-cell">
                {v.color || "—"}
                <span className="block text-xs text-support">
                  {v.year ?? "—"}
                </span>
              </td>
              <td className="hidden md:table-cell">
                {v.customer.name}
                <span className="block text-xs text-support">
                  {formatPhone(v.customer.phone) || "—"}
                </span>
              </td>
              <td>
                <VehicleActions vehicle={v} actions={actions} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination data={data} page={page} label="veículo" />
    </>
  );
}
export function Profile({ query, actions }) {
  const v = query.data;
  return (
    <>
      <Link id="return-list" className="customer-btn" to="/vehicles" replace>
        <ArrowLeft size={16} />
        Voltar para veículos
      </Link>
      {!v || query.isError ? (
        <Pending query={query} detail label="Veículo" />
      ) : (
        <section className="rounded-card border border-border bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-heading">
                {v.plate} <Badge record={v} />
              </h2>
              <p className="mt-1 font-bold">
                {v.brand} {v.model}
              </p>
            </div>
            <VehicleActions vehicle={v} actions={actions} detail />
          </div>
          <dl className="mt-5 grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-2">
            {Object.entries({
              Cor: v.color,
              Ano: v.year,
              Cliente: (
                <Link
                  className="font-bold text-primary underline"
                  to={"/customers/" + v.customer.id}
                >
                  {v.customer.name}
                </Link>
              ),
              Telefone: formatPhone(v.customer.phone),
              Cadastro: v.createdAt.slice(0, 10).split("-").reverse().join("/"),
              "Última atualização": v.updatedAt
                ?.slice(0, 10)
                .split("-")
                .reverse()
                .join("/"),
            }).map(([label, value]) => (
              <div key={label}>
                <dt className="text-support">{label}</dt>
                <dd>{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </>
  );
}
