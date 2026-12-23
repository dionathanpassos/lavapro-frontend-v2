import { useId, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getFinancial } from "./api";

/** Isola cada montagem do painel sem gravar o token na chave de cache. */
export function useFinancial(token, setToken) {
  const id = useId();
  const query = useQuery({
    queryKey: ["financial", id],
    queryFn: ({ signal }) => getFinancial(token, signal),
    retry: false,
    gcTime: 0,
    networkMode: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const expired = query.error?.status === 401;
  useEffect(() => {
    if (expired) setToken(null);
  }, [expired, setToken]);
  return { ...query, expired };
}
