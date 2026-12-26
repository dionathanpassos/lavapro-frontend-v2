import { Toolbar, Pending } from "../RecordControls";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Plus, X } from "lucide-react";
import { HeaderContent } from "../../app/layout/Header";
import { useFeedback } from "../../components/Feedback";
import { useRecords } from "../useRecords";
import { getVehicles, changeVehicle } from "./api";
import { VehicleForm } from "./VehicleForm";
import { Profile, Results } from "./VehicleViews";

export function Vehicles() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast, confirmRemoval } = useFeedback();
  const [filters, setFilters] = useState({
    term: "",
    number: 0,
    sort: "createdAt,DESC",
  });
  const [term, change] = useState("");
  const [editor, edit] = useState(null);

  const [created, setCreated] = useState(null);
  const origin = useRef(null);
  const { list, profile, mutation } = useRecords(
    id,
    filters,
    getVehicles,
    changeVehicle,
  );
  const waiting = term.trim() !== filters.term;
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(
      () => setFilters((prev) => ({ ...prev, term: term.trim(), number: 0 })),
      300,
    );
    return () => clearTimeout(timer);
  }, [term, waiting]);
  useLayoutEffect(() => {
    if (id) {
      window.scrollTo({ top: 0, behavior: "instant" });
      document.getElementById("return-list")?.focus({ preventScroll: true });
    } else if (origin.current) {
      const { position, link } = origin.current;
      window.scrollTo({ top: position, behavior: "instant" });
      (
        document.getElementById(link) ??
        document.getElementById("search-record")
      )?.focus({ preventScroll: true });
      origin.current = null;
    }
  }, [id]);
  if (
    list.data &&
    filters.number >= list.data.totalPages &&
    filters.number > 0 &&
    !list.isFetching &&
    !id
  ) {
    setFilters((prev) => ({
      ...prev,
      number: Math.max(0, list.data.totalPages - 1),
    }));
  }
  function apply(value, sort = filters.sort) {
    change(value);
    setFilters({ term: value.trim(), number: 0, sort });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function remember(event) {
    origin.current = { position: window.scrollY, link: event.currentTarget.id };
  }
  async function save(input) {
    const result = await mutation.mutateAsync(input);
    edit(null);

    if (result) setCreated(result.id);
    toast(result ? "Veículo cadastrado" : "Alterações salvas");
  }
  async function remove(vehicle) {
    if (
      !(await confirmRemoval(
        "Excluir " + vehicle.plate + " (" + vehicle.model + ")?",
      ))
    )
      return;
    try {
      await mutation.mutateAsync({ id: vehicle.id });
      if (created === vehicle.id) setCreated(null);
      if (id) navigate("/vehicles", { replace: true });
      toast("Veículo excluído");
    } catch (error) {
      toast(
        error.status === 404
          ? "Veículo não encontrado"
          : "Não foi possível excluir. Tente novamente.",
        "error",
      );
    }
  }
  const actions = {
    edit: (vehicle) => edit({ vehicle }),
    remove,
    busy: mutation.isPending,
  };
  const busy = waiting || list.isPending || (!list.data && list.isFetching);
  return (
    <>
      <HeaderContent
        title={id ? "Ficha do veículo" : "Veículos"}
        section="Operação"
        status={id ? "Dados do veículo e do cliente" : ""}
      >
        {!id && (
          <button className="action px-3" onClick={() => edit({})}>
            <Plus size={16} />
            Novo veículo
          </button>
        )}
      </HeaderContent>
      {id ? (
        <Profile query={profile} actions={actions} />
      ) : (
        <>
          {created != null && (
            <div className="flex items-center justify-between rounded-control bg-surface px-4 text-sm">
              Veículo cadastrado
              <Link
                className="customer-btn"
                id="created"
                to={"/vehicles/" + created}
                onClick={remember}
              >
                Ver ficha
              </Link>
              <button
                aria-label="Dispensar"
                className="grid size-11 place-items-center"
                onClick={() => setCreated(null)}
              >
                <X size={16} />
              </button>
            </div>
          )}
          <section className="rounded-card border border-border bg-surface">
            <Toolbar
              label="Buscar veículo"
              placeholder="Placa, modelo, marca, cliente ou telefone"
              term={term}
              change={change}
              apply={apply}
              sort={filters.sort}
              order={(sort) => apply(term, sort)}
            >
              <option value="createdAt,DESC">Mais recentes</option>
              <option value="createdAt,ASC">Mais antigos</option>
              <option value="brand,ASC">Marca (A–Z)</option>
              <option value="brand,DESC">Marca (Z–A)</option>
              <option value="model,ASC">Modelo (A–Z)</option>
              <option value="model,DESC">Modelo (Z–A)</option>
              <option value="plate,ASC">Placa (A–Z)</option>
              <option value="plate,DESC">Placa (Z–A)</option>
            </Toolbar>
            {busy || list.isError ? (
              <Pending query={waiting ? {} : list} />
            ) : list.data.content.length ? (
              <Results
                data={list.data}
                actions={actions}
                remember={remember}
                page={(number) => {
                  setFilters({ ...filters, number });
                  window.scrollTo({ top: 0, behavior: "instant" });
                }}
              />
            ) : (
              <div role="status" className="p-8 text-center text-support">
                {filters.term ? (
                  <>
                    <p>Nenhum veículo encontrado</p>
                    <button
                      className="customer-btn mt-3"
                      onClick={() => apply("")}
                    >
                      Limpar busca
                    </button>
                  </>
                ) : (
                  "Nenhum veículo cadastrado"
                )}
              </div>
            )}
          </section>
        </>
      )}
      {editor && (
        <VehicleForm
          editor={editor}
          close={() => {
            edit(null);
          }}
          save={save}
        />
      )}
    </>
  );
}
