import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { HeaderContent } from "../../app/layout/Header";
import { useFeedback } from "../../components/Feedback";
import { Toolbar, Pending } from "../RecordControls";
import { useRecords } from "../useRecords";
import { changeCatalog, getCatalog } from "./api";
import { CatalogForm } from "./CatalogForm";
import { Results, Profile } from "./Views";

const initial = {
  term: "",
  number: 0,
  status: "",
  type: "",
  sort: "createdAt,DESC",
};

function Filter({ label, value, onChange, children }) {
  return (
    <label className="min-w-0 text-sm font-bold">
      {label}
      <select
        className="mt-1 block h-11 w-full rounded-control border border-border bg-surface px-2 hover:border-primary"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Todos</option>
        {children}
      </select>
    </label>
  );
}

export function Catalog() {
  const { id } = useParams();
  const { toast, confirmRemoval } = useFeedback();
  const [filters, setFilters] = useState(initial);
  const [term, change] = useState("");
  const [editor, edit] = useState(null);
  const { list, profile, mutation } = useRecords(
    id,
    filters,
    getCatalog,
    changeCatalog,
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
  useEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById("return-list")?.focus();
  }, [id]);
  if (
    !id &&
    !list.isFetching &&
    filters.number > 0 &&
    filters.number >= list.data?.totalPages
  )
    setFilters({ ...filters, number: Math.max(0, list.data.totalPages - 1) });

  function apply(value, patch = {}) {
    change(value);
    setFilters({ ...filters, term: value.trim(), number: 0, ...patch });
    window.scrollTo(0, 0);
  }
  async function save(values) {
    await mutation.mutateAsync({ id: editor.id, values });
    edit(null);
    toast(editor.id == null ? "Item cadastrado" : "Alterações salvas");
  }
  async function toggle(item) {
    if (
      item.active &&
      !(await confirmRemoval("Desativar " + item.name + "?", "Desativar"))
    )
      return;
    const query = id ? profile : list;
    try {
      await mutation.mutateAsync({ id: item.id, active: !item.active });
      if (id) await profile.refetch();
      toast(item.active ? "Item desativado" : "Item ativado");
    } catch (error) {
      if ([400, 404].includes(error.status)) query.refetch();
      toast(
        typeof error.data?.message === "string" &&
          [400, 404].includes(error.status)
          ? error.data.message
          : "Não foi possível alterar o status. Tente novamente.",
        "error",
      );
    }
  }
  const actions = {
    edit,
    toggle,
    busy: mutation.isPending || (id ? profile : list).isFetching,
  };
  return (
    <>
      <HeaderContent
        title={id ? "Ficha do item" : "Produtos e serviços"}
        section="Operação"
      >
        {!id && (
          <button className="action px-3" onClick={() => edit({})}>
            <Plus size={16} />
            Novo item
          </button>
        )}
      </HeaderContent>
      {id ? (
        <Profile query={profile} actions={actions} />
      ) : (
        <section className="rounded-card border border-border bg-surface">
          <Toolbar
            label="Buscar"
            placeholder="Nome do produto ou serviço"
            term={term}
            change={change}
            apply={apply}
            filters={
              <>
                <Filter
                  label="Status"
                  value={filters.status}
                  onChange={(status) => apply(term, { status })}
                >
                  <option value="true">Ativos</option>
                  <option value="false">Inativos</option>
                </Filter>
                <Filter
                  label="Tipo"
                  value={filters.type}
                  onChange={(type) => apply(term, { type })}
                >
                  <option value="SERVICE">Serviço</option>
                  <option value="PRODUCT">Produto</option>
                </Filter>
              </>
            }
            reset={() => apply("", initial)}
            sort={filters.sort}
            order={(sort) => apply(term, { sort })}
          >
            <option value="createdAt,DESC">Mais recentes</option>
            <option value="createdAt,ASC">Mais antigos</option>
            <option value="name,ASC">Nome (A–Z)</option>
            <option value="name,DESC">Nome (Z–A)</option>
          </Toolbar>
          {waiting || list.isPending || list.isError ? (
            <Pending query={waiting ? {} : list} />
          ) : list.data.content.length ? (
            <Results
              data={list.data}
              actions={actions}
              page={(number) => apply(term, { number })}
            />
          ) : (
            <p role="status" className="p-8 text-center text-support">
              {filters.term || filters.status || filters.type
                ? "Nenhum item encontrado com esses filtros."
                : "Nenhum produto ou serviço cadastrado."}
            </p>
          )}
        </section>
      )}
      {editor && (
        <CatalogForm item={editor} close={() => edit(null)} save={save} />
      )}
    </>
  );
}
