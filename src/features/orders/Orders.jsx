import {
  MobileFilters,
  paymentDatasetOptions,
  useMobileOrders,
} from "./MobileFilters";
import { Stage, stages } from "../../components/OrderStage";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { HeaderContent } from "../../app/layout/Header";
import { formatPhone } from "../../lib/format";
import { useFeedback } from "../../components/Feedback";
import { useRecords } from "../useRecords";
import { Toolbar, Pagination, Pending } from "../RecordControls";
import { VehicleForm } from "../vehicles/VehicleForm";
import { getOrders, changeOrder } from "./api";
import { Next, date, total, field, Modal, Picker } from "./controls";
import { Detail } from "./Detail";
import {
  PAYMENT_FILTER_TOO_LARGE,
  filterOrdersByPayment,
  orderStageKey,
} from "./paymentFilter";
const initial = {
  number: 0,
  term: "",
  status: "",
  startDate: "",
  endDate: "",
  payment: "",
};
const base = "/service-orders";

/** Serializa envios e sincroniza a consulta atual sem repetir mutações. */
function useOperations(query, mutation) {
  const navigate = useNavigate();
  const { toast, confirmRemoval } = useFeedback();
  const [revision, refreshCounts] = useState(0);
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [uncertain, setUncertain] = useState(false);
  async function run(input, message, prompt, label) {
    if (lock.current || uncertain) return;
    lock.current = true;
    setPending(true);
    setError(null);
    try {
      if (prompt && !(await confirmRemoval(prompt, label))) return;
      const result = await mutation.mutateAsync(input);
      refreshCounts((n) => n + 1);
      if (input.action === "cancelOrder") navigate(base, { replace: true });
      else if (input.action !== "open") {
        const result = await query.refetch();
        if (
          result.isError &&
          ["add", "edit", "remove"].includes(input.action)
        ) {
          setUncertain(true);
          setError({
            text: "Alteração enviada. Atualize a ficha antes de continuar.",
          });
          return;
        }
      }
      toast(message);
      return result ?? true;
    } catch (e) {
      const unknown = !e.status || e.status >= 500 || e.status === 408;
      const text = unknown
        ? "Resultado incerto. Confira os registros antes de repetir."
        : e.data?.fieldErrors?.observations ||
          e.data?.message ||
          "Não foi possível concluir. Tente novamente.";
      setError({ text, fields: e.data?.fieldErrors, status: e.status });
      if (input.action === "open" && e.status === 404) input.resetVehicle();
      if (unknown) {
        refreshCounts((n) => n + 1);
        setUncertain(true);
        await query.refetch();
      }
      toast(text, "error");
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  return {
    run,
    revision,
    busy: pending || uncertain || query.isFetching,
    error,
    clear: () => setError(null),
    notice: uncertain ? (
      <div className="space-y-2 rounded-control bg-canvas p-3" role="alert">
        Resultado incerto. Confira os registros atualizados antes de repetir.{" "}
        <button
          className="customer-btn"
          onClick={async () => {
            if ((await query.refetch()).isSuccess) {
              setUncertain(false);
              setError(null);
            }
          }}
        >
          Atualizar e conferir
        </button>
      </div>
    ) : null,
  };
}

function OpenOrder({ ops, close, mutation, created }) {
  const [vehicle, select] = useState(null);
  const [creating, create] = useState(false);
  const [observations, set] = useState("");
  const navigate = useNavigate();
  const error = ops.error;
  return (
    <Modal title="Nova OS" close={close} busy={mutation.isPending}>
      {vehicle ? (
        <div>
          <strong>{vehicle.plate}</strong> ·{" "}
          {[vehicle.model, vehicle.color, vehicle.customer.name]
            .filter(Boolean)
            .join(" · ")}{" "}
          <button
            className="customer-btn"
            disabled={ops.busy}
            onClick={() => select(null)}
          >
            Trocar
          </button>
        </div>
      ) : (
        <Picker
          vehicle
          choose={(v) => {
            select(v);
            ops.clear();
          }}
          create={() => create(true)}
          disabled={ops.busy}
        />
      )}
      {error && (
        <p role="alert" className="text-danger">
          {error.status === 404
            ? "Veículo não encontrado. Escolha outro veículo."
            : (error.fields?.vehicleId ?? error.text)}
        </p>
      )}
      <label className="block text-sm font-bold">
        Observações (opcional)
        <textarea
          className={field}
          rows={3}
          value={observations}
          disabled={ops.busy}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {error?.fields?.observations && (
        <p role="alert" className="text-danger">
          {error.fields.observations}
        </p>
      )}
      {ops.notice}
      <button
        className="action w-full disabled:opacity-50"
        disabled={!vehicle || ops.busy}
        onClick={async () => {
          const result = await ops.run(
            {
              action: "open",
              resetVehicle: () => select(null),
              values: { vehicleId: vehicle.id, observations },
            },
            "OS aberta",
          );
          if (result) {
            created(result.id);
            close();
            navigate(base + "/" + result.id);
          }
        }}
      >
        Abrir OS
      </button>
      {creating && (
        <VehicleForm
          editor={{}}
          close={() => create(false)}
          save={async ({ values }) => {
            const v = await mutation.mutateAsync({ action: "vehicle", values });
            select(v);
            create(false);
            ops.clear();
          }}
        />
      )}
    </Modal>
  );
}
function PaymentStatus({ o }) {
  if (orderStageKey(o) === "CANCELLED" && !o.isPaid) {
    return (
      <span
        aria-label="Sem cobrança"
        className="inline-block px-2.5 py-0.5 text-sm font-bold text-support"
      >
        —
      </span>
    );
  }
  const [label, tone] =
    o.isPaid == null
      ? ["Não informado", "bg-canvas text-support"]
      : o.isPaid
        ? ["Pago", "bg-success-bg text-success"]
        : ["Pendente", "bg-danger-bg text-danger"];
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-bold ${tone}`}
    >
      {label}
    </span>
  );
}

function MobileOrders({ orders, ops, remember }) {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const todayLabel = today.toLocaleDateString("pt-BR");
  const yesterdayLabel = yesterday.toLocaleDateString("pt-BR");
  const days = orders.map((o) =>
    new Date(o.createdAt).toLocaleDateString("pt-BR"),
  );
  return (
    <div className="space-y-3 bg-canvas py-4 md:hidden">
      {orders.map((o, index) => {
        const { model, plate, customer } = o.vehicle;
        const phone = formatPhone(customer.phone);
        const day = days[index];
        const prefix =
          day === todayLabel
            ? "Hoje · "
            : day === yesterdayLabel
              ? "Ontem · "
              : "";
        return (
          <Fragment key={o.id}>
            {day !== days[index - 1] && (
              <h2 className="px-1 pt-2 text-xs font-extrabold uppercase tracking-wide text-support first:pt-0">
                {prefix}
                {day}
              </h2>
            )}
            <article className="relative rounded-card border border-border bg-surface p-3 text-sm sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-support">
                  <Link
                    to={base + "/" + o.id}
                    onClick={remember}
                    aria-label={`Abrir OS #${o.id}, ${model}, ${plate}`}
                    className="font-extrabold text-primary after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2"
                  >
                    #{o.id}
                  </Link>
                  {" · "}
                  <time dateTime={o.createdAt}>
                    {new Date(o.createdAt).toLocaleTimeString("pt-BR", {
                      timeStyle: "short",
                    })}
                  </time>
                </div>
                <Stage o={o} />
              </div>
              <h3 className="mt-2 text-lg font-extrabold leading-tight text-heading [overflow-wrap:anywhere]">
                {model}{" "}
                <span className="whitespace-nowrap">
                  ·{" "}
                  {plate.replace(
                    /^([a-z]{3})([0-9][a-z0-9][0-9]{2})$/i,
                    "$1-$2",
                  )}
                </span>
              </h3>
              <p className="mt-1 text-support [overflow-wrap:anywhere]">
                {customer.name}
                {phone && <span className="whitespace-nowrap"> · {phone}</span>}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong className="block text-lg font-extrabold text-heading">
                    {total(o)}
                  </strong>
                  <PaymentStatus o={o} />
                </div>
                <div className="relative empty:hidden">
                  <Next o={o} ops={ops} />
                </div>
              </div>
            </article>
          </Fragment>
        );
      })}
    </div>
  );
}

function List({ data, ops, page, remember }) {
  return (
    <>
      <MobileOrders orders={data.content} ops={ops} remember={remember} />
      <table className="customer-table max-md:hidden md:[&_td]:px-1 md:[&_th]:px-1 xl:[&_td]:px-4 xl:[&_th]:px-4">
        <thead>
          <tr>
            {[
              "OS",
              "Abertura",
              "Veículo",
              "Cliente",
              "Status",
              "Total",
              "Status financeiro",
              "Ações",
            ].map((label) => (
              <th
                key={label}
                scope="col"
                className="[overflow-wrap:normal] last:text-center"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.content.map((o) => {
            const { model, plate, customer } = o.vehicle;
            return (
              <tr key={o.id}>
                <td>
                  <Link
                    to={base + "/" + o.id}
                    onClick={remember}
                    aria-label={"Abrir OS #" + o.id}
                    className="inline-flex min-h-11 min-w-11 items-center font-extrabold text-primary hover:underline"
                  >
                    #{o.id}
                  </Link>
                </td>
                <td className="text-xs text-support xl:text-sm">
                  <time
                    dateTime={o.createdAt}
                    className="[overflow-wrap:normal]"
                  >
                    {date(o.createdAt)}
                  </time>
                </td>
                <td>
                  <strong className="block text-heading">{model}</strong>
                  <span className="block whitespace-nowrap text-xs text-support">
                    {plate.replace(
                      /^([a-z]{3})([0-9][a-z0-9][0-9]{2})$/i,
                      "$1-$2",
                    )}
                  </span>
                </td>
                <td>
                  <strong className="block text-heading">
                    {customer.name}
                  </strong>
                  <span className="block whitespace-nowrap text-xs text-support">
                    {formatPhone(customer.phone) || "—"}
                  </span>
                </td>
                <td>
                  <Stage o={o} />
                </td>
                <td className="font-bold text-heading [overflow-wrap:normal]">
                  {total(o)}
                </td>
                <td>
                  <PaymentStatus o={o} />
                </td>
                <td className="text-center">
                  <Next o={o} ops={ops} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Pagination data={data} page={page} label="OS" plural="OS" />
    </>
  );
}
export function Orders() {
  const { id } = useParams();
  const { token, logout } = useOutletContext();
  const scope = useId();
  const mobile = useMobileOrders();
  const [filters, set] = useState(initial);
  const [term, change] = useState("");
  const [open, show] = useState(false);
  const position = useRef(null);
  const launchCartRef = useRef(null);
  const invalid =
    filters.startDate && filters.endDate && filters.startDate > filters.endDate;
  const waiting = term.trim() !== filters.term;
  const paymentActive = !!filters.payment;
  const { list, profile, mutation } = useRecords(
    id,
    filters,
    getOrders,
    changeOrder,
    { autoRefresh: false, listEnabled: !invalid && !paymentActive },
  );
  const ops = useOperations(id ? profile : list, mutation);
  const paymentDataset = useQuery(
    paymentDatasetOptions(
      { scope: scope + ":" + ops.revision, token },
      filters,
      !id && !invalid && !waiting && paymentActive,
    ),
  );
  const filteredPage =
    paymentActive && paymentDataset.isSuccess
      ? filterOrdersByPayment(
          paymentDataset.data,
          filters.payment,
          filters.status,
          filters.number,
          10,
        )
      : null;
  const activeList = paymentActive
    ? {
        ...paymentDataset,
        data: filteredPage,
      }
    : list;
  useEffect(() => {
    if (paymentDataset.error?.status === 401) logout();
  }, [paymentDataset.error, logout]);
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(
      () => set((prev) => ({ ...prev, term: term.trim(), number: 0 })),
      300,
    );
    return () => clearTimeout(timer);
  }, [waiting, term]);
  useEffect(() => {
    if (!id) launchCartRef.current = null;
    if (id) window.scrollTo(0, 0);
    else if (position.current != null && activeList.data) {
      window.scrollTo(0, position.current);
      position.current = null;
    }
  }, [id, activeList.data]);
  function apply(value, patch = {}) {
    change(value);
    set({ ...filters, term: value.trim(), number: 0, ...patch });
    window.scrollTo(0, 0);
  }
  return (
    <>
      <HeaderContent
        section="Operação"
        title={
          id ? (
            <span className="flex flex-wrap items-center gap-2">
              <span>OS #{id}</span>
              {profile.data && (
                <>
                  <span className="text-base lg:hidden">
                    {profile.data.vehicle.plate}
                  </span>
                  <Stage o={profile.data} />
                </>
              )}
            </span>
          ) : (
            "Ordens de serviço"
          )
        }
      >
        {id ? (
          <Link className="customer-btn" to={base}>
            Voltar para ordens
          </Link>
        ) : (
          <button
            className="action"
            onClick={() => {
              ops.clear();
              show(true);
            }}
          >
            <Plus size={16} />
            Nova OS
          </button>
        )}
      </HeaderContent>
      {ops.notice}
      {id ? (
        <>
          {profile.isError && profile.data && (
            <div role="alert">
              Não foi possível atualizar a ficha.{" "}
              <button
                className="customer-btn"
                onClick={() => profile.refetch()}
              >
                Tentar novamente
              </button>
            </div>
          )}
          {!profile.data ? (
            <Pending query={profile} detail label="Ordem de serviço" />
          ) : (
            <Detail
              key={id}
              o={profile.data}
              launchCartRef={launchCartRef}
              ops={{ ...ops, busy: ops.busy || profile.isError }}
              refresh={profile.refetch}
            />
          )}
        </>
      ) : (
        <section className="rounded-card border border-border bg-surface max-md:border-transparent max-md:bg-canvas">
          {mobile ? (
            <MobileFilters
              filters={filters}
              term={term}
              change={change}
              apply={apply}
              list={activeList}
              scope={scope}
              revision={ops.revision}
              paused={!!invalid || waiting}
              stageCounts={filteredPage?.stageCounts}
            />
          ) : (
            <Toolbar
              label="Buscar OS"
              placeholder="Nome ou placa"
              term={term}
              change={change}
              apply={apply}
              reset={() => apply("", initial)}
              filters={
                <>
                  <label className="col-span-full min-w-0 text-sm font-bold sm:col-span-1">
                    Etapa
                    <select
                      className={field}
                      value={filters.status}
                      onChange={(e) => apply(term, { status: e.target.value })}
                    >
                      <option value="">Todas</option>
                      {Object.entries(stages).map(([k, v]) => (
                        <option key={k} value={k}>
                          {k === "READY" ? "Pronta" : v}
                        </option>
                      ))}
                    </select>
                  </label>
                  {["startDate", "endDate"].map((key, i) => (
                    <label key={key} className="min-w-0 text-sm font-bold">
                      {i ? "Até" : "Abertura de"}
                      <input
                        type="date"
                        className={field + " px-1 text-sm"}
                        value={filters[key]}
                        onChange={(e) =>
                          apply(term, {
                            [key]: e.target.value,
                            period: "custom",
                          })
                        }
                      />
                    </label>
                  ))}
                </>
              }
            />
          )}
          {invalid ? (
            <p role="alert" className="p-4 text-danger">
              A data final deve ser igual ou posterior à inicial.
            </p>
          ) : paymentActive &&
            paymentDataset.error?.code === PAYMENT_FILTER_TOO_LARGE ? (
            <div role="alert" className="space-y-3 p-4 text-center">
              <p className="text-danger">{paymentDataset.error.message}</p>
              <button
                className="customer-btn mx-auto flex"
                onClick={() => apply(term, { payment: "" })}
              >
                Voltar para Todos
              </button>
            </div>
          ) : waiting || activeList.isPending || activeList.isError ? (
            <Pending query={waiting ? {} : activeList} />
          ) : activeList.data.content.length ? (
            <>
              {paymentActive && filteredPage?.unknownCount > 0 && (
                <p
                  role="status"
                  className="mx-0 mt-3 rounded-control border border-border bg-surface px-3 py-2 text-sm text-support md:mx-4"
                >
                  {filteredPage.unknownCount}{" "}
                  {filteredPage.unknownCount === 1
                    ? "OS sem informação de pagamento não entra neste filtro."
                    : "OS sem informação de pagamento não entram neste filtro."}
                </p>
              )}
              <List
                data={activeList.data}
                ops={ops}
                remember={() => (position.current = window.scrollY)}
                page={(number) => apply(term, { number })}
              />
            </>
          ) : (
            <p className="p-6 text-center" role="status">
              Nenhuma OS encontrada.
              {paymentActive && filteredPage?.unknownCount > 0 && (
                <span className="mt-2 block text-sm text-support">
                  {filteredPage.unknownCount}{" "}
                  {filteredPage.unknownCount === 1
                    ? "OS sem informação de pagamento ficou fora deste filtro."
                    : "OS sem informação de pagamento ficaram fora deste filtro."}
                </span>
              )}
              {mobile && (
                <button
                  className="customer-btn mx-auto mt-3 flex"
                  onClick={() => apply("", initial)}
                >
                  Limpar filtros
                </button>
              )}
            </p>
          )}
        </section>
      )}
      {open && (
        <OpenOrder
          created={(id) => {
            launchCartRef.current = id;
          }}
          ops={ops}
          mutation={mutation}
          close={() => show(false)}
        />
      )}
    </>
  );
}
