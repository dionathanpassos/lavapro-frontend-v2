import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Plus, Search, X } from "lucide-react";
import { HeaderContent } from "../../app/layout/Header";
import { useFeedback } from "../../components/Feedback";
import { formatPhone } from "../../lib/format";
import { CustomerForm } from "./CustomerForm";
import { Pending, Profile, Results } from "./CustomerViews";
import { useCustomers } from "./useCustomers";

function Toolbar({ term, change, apply, sort, order }) {
  const input = useRef(null);
  return (
    <div className="sticky top-[60px] z-10 flex flex-col gap-2 rounded-t-card border-b border-border bg-surface p-3 md:flex-row md:items-end md:gap-4 md:p-5 lg:top-0">
      <form
        role="search"
        className="flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          apply(term);
        }}
      >
        <label className="text-sm font-bold" htmlFor="search-client">
          Buscar cliente
        </label>
        <div className="mt-1 flex items-center rounded-control border border-support pl-3 focus-within:ring-2 focus-within:ring-primary">
          <Search size={18} className="shrink-0 text-support" />
          <input
            id="search-client"
            ref={input}
            className="h-11 min-w-0 flex-1 rounded-r-control bg-transparent px-2 placeholder:text-support focus-visible:outline-none"
            placeholder="Nome, telefone ou placa"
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
      <label className="flex items-center gap-2 text-sm font-bold md:block">
        <span>
          Ordenar<span className="hidden md:inline"> por</span>
        </span>
        <select
          value={sort}
          onChange={(e) => order(e.target.value)}
          className="block h-11 min-w-0 flex-1 rounded-control border border-border bg-surface px-2 hover:border-primary md:mt-1"
        >
          <option value="">Mais recentes</option>
          <option value="name,ASC">Nome (A–Z)</option>
          <option value="name,DESC">Nome (Z–A)</option>
          <option value="phone,ASC">Telefone crescente</option>
          <option value="phone,DESC">Telefone decrescente</option>
        </select>
      </label>
    </div>
  );
}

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
        document.getElementById("search-client")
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
              term={term}
              change={change}
              apply={apply}
              sort={filters.sort}
              order={(sort) => apply(term, sort)}
            />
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
