import { Toolbar, Pending } from "../RecordControls";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Plus, X } from "lucide-react";
import { HeaderContent } from "../../app/layout/Header";
import { useFeedback } from "../../components/Feedback";
import { formatPhone } from "../../lib/format";
import { CustomerForm } from "./CustomerForm";
import { Profile, Results } from "./CustomerViews";
import { useCustomers } from "./useCustomers";

export function Customers() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast, confirmRemoval } = useFeedback();
  const [filters, setFilters] = useState({ term: "", number: 0, sort: "" });
  const [term, change] = useState("");
  const [editor, edit] = useState(null);
  const [draft, setDraft] = useState(null);
  const [created, setCreated] = useState(null);
  const origin = useRef(null);
  const { list, profile, mutation } = useCustomers(id, filters);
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
    if (editor.draft) setDraft(null);
    if (result) setCreated(result.id);
    toast(result ? "Cliente cadastrado" : "Alterações salvas");
  }
  async function remove(customer) {
    if (
      !(await confirmRemoval(
        "Excluir " +
          customer.name +
          " (" +
          (formatPhone(customer.phone) || "sem telefone") +
          ")?",
      ))
    )
      return;
    try {
      await mutation.mutateAsync({ id: customer.id });
      if (created === customer.id) setCreated(null);
      if (id) navigate("/customers", { replace: true });
      toast("Cliente excluído");
    } catch (error) {
      toast(
        error.status === 404
          ? "Cliente não encontrado"
          : "Não foi possível excluir. Tente novamente.",
        "error",
      );
    }
  }
  const actions = {
    edit: (customer) => edit({ customer }),
    remove,
    busy: mutation.isPending,
  };
  const busy = waiting || list.isPending || (!list.data && list.isFetching);
  return (
    <>
      <HeaderContent
        title={id ? "Ficha do cliente" : "Clientes"}
        section="Operação"
        status={id ? "Dados de contato e veículos" : ""}
      >
        {!id && (
          <button className="action px-3" onClick={() => edit({})}>
            <Plus size={16} />
            Novo cliente
          </button>
        )}
      </HeaderContent>
      {draft && (
        <button className="customer-btn" onClick={() => edit(draft)}>
          Voltar ao rascunho
        </button>
      )}
      {id ? (
        <Profile query={profile} actions={actions} />
      ) : (
        <>
          {created != null && (
            <div className="flex items-center justify-between rounded-control bg-surface px-4 text-sm">
              Cliente cadastrado
              <Link
                className="customer-btn"
                id="created"
                to={"/customers/" + created}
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
              label="Buscar cliente"
              placeholder="Nome, telefone ou placa"
              term={term}
              change={change}
              apply={apply}
              sort={filters.sort}
              order={(sort) => apply(term, sort)}
            >
              <option value="">Mais recentes</option>
              <option value="createdAt,ASC">Mais antigos</option>
              <option value="name,ASC">Nome (A–Z)</option>
              <option value="name,DESC">Nome (Z–A)</option>
              <option value="phone,ASC">Telefone crescente</option>
              <option value="phone,DESC">Telefone decrescente</option>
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
                    <p>Nenhum cliente encontrado</p>
                    <button
                      className="customer-btn mt-3"
                      onClick={() => apply("")}
                    >
                      Limpar busca
                    </button>
                  </>
                ) : (
                  "Nenhum cliente cadastrado"
                )}
              </div>
            )}
          </section>
        </>
      )}
      {editor && (
        <CustomerForm
          editor={editor}
          close={() => {
            if (editor.draft) setDraft(null);
            edit(null);
          }}
          save={save}
          lookup={(values) => {
            setDraft({ ...editor, draft: values });
            edit(null);
            apply(values.phone);
            if (id) navigate("/customers");
          }}
        />
      )}
    </>
  );
}
