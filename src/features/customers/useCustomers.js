import { useEffect, useId } from "react";
import { useOutletContext } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { changeCustomer, getCustomers } from "./api";

/** Isola o cache na sessão da tela e atualiza lista e ficha após gravações. */
export function useCustomers(id, filters) {
  const { token, logout } = useOutletContext();
  const scope = useId();
  const client = useQueryClient();
  const options = { retry: false, refetchOnWindowFocus: false, gcTime: 0 };
  const list = useQuery({
    ...options,
    queryKey: [scope, "list", filters],
    enabled: !id,
    queryFn: ({ signal }) => getCustomers(token, null, filters, signal),
  });
  const profile = useQuery({
    ...options,
    queryKey: [scope, "detail", id],
    enabled: !!id,
    queryFn: ({ signal }) => getCustomers(token, id, filters, signal),
  });
  const mutation = useMutation({
    mutationFn: (input) => changeCustomer(token, input),
    onSuccess: (_, input) => {
      client.invalidateQueries({ queryKey: [scope, "list"] });
      if (input.values && input.id != null)
        client.invalidateQueries({
          queryKey: [scope, "detail", String(input.id)],
        });
    },
  });
  const expired = [list.error, profile.error, mutation.error].some(
    (error) => error?.status === 401,
  );
  useEffect(() => {
    if (expired) logout();
  }, [expired, logout]);
  return { list, profile, mutation };
}
