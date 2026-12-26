import { useEffect, useId, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getCustomers } from "../customers/api";
import { Input } from "../../components/Controls";
import { formatPhone } from "../../lib/format";
import { Pending } from "../RecordControls";

/** Busca clientes por página enquanto o seletor está aberto. */
function useOptions(search, enabled) {
  const { token, logout } = useOutletContext();
  const scope = useId();
  const result = useQuery({
    queryKey: [scope, search],
    enabled,
    retry: false,
    gcTime: 0,
    queryFn: ({ signal }) => getCustomers(token, null, search, signal),
  });
  const expired = result.error?.status === 401;
  useEffect(() => {
    if (expired) logout();
  }, [expired, logout]);
  return result;
}
export function CustomerPicker({ initial, onChange, error, disabled }) {
  const [selected, select] = useState(initial);
  const [text, setText] = useState("");
  const [search, setSearch] = useState({ number: 0, term: "" });
  const waiting = text.trim() !== search.term;
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(
      () => setSearch({ term: text.trim(), number: 0 }),
      300,
    );
    return () => clearTimeout(timer);
  }, [text, waiting]);
  const query = useOptions(search, !selected && !waiting);
  const data = query.data;
  function choose(c) {
    select(c);
    onChange(c?.id);
  }
  const display = (c) =>
    [c.name, formatPhone(c.phone)].filter(Boolean).join(" · ");
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-2 text-sm">
      {selected ? (
        <>
          <legend className="font-bold">Cliente</legend>
          <div className="flex items-center justify-between gap-2">
            <span className="[overflow-wrap:anywhere]">
              {display(selected)}
            </span>
            <button
              type="button"
              className="customer-btn"
              onClick={() => choose(null)}
            >
              Trocar
            </button>
          </div>
          {error && (
            <p role="alert" className="text-danger">
              {error.message}
            </p>
          )}
        </>
      ) : (
        <>
          <Input
            label="Cliente"
            name="customerSearch"
            placeholder="Buscar por nome, telefone ou placa"
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            error={error}
            required
          />
          {waiting || query.isPending || query.isError ? (
            <Pending query={waiting ? {} : query} />
          ) : (
            <>
              <div className="max-h-40 overflow-y-auto rounded-control border border-border">
                {!data.content.length && (
                  <p role="status" className="p-3">
                    Nenhum cliente encontrado
                  </p>
                )}
                {data.content.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    disabled={!!c.deletedAt}
                    className="block min-h-11 w-full p-2 text-left [overflow-wrap:anywhere] hover:bg-canvas disabled:opacity-50"
                    onClick={() => choose(c)}
                  >
                    {display(c)}
                    {c.deletedAt ? " (excluído)" : ""}
                  </button>
                ))}
              </div>
              {data.totalPages > 1 && (
                <div className="flex justify-between">
                  <button
                    type="button"
                    className="customer-btn"
                    disabled={data.first}
                    onClick={() =>
                      setSearch({ ...search, number: data.number - 1 })
                    }
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    className="customer-btn"
                    disabled={data.last}
                    onClick={() =>
                      setSearch({ ...search, number: data.number + 1 })
                    }
                  >
                    Próxima
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </fieldset>
  );
}
