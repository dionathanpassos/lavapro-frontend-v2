import { useOutletContext } from "react-router-dom";
import { useId, useEffect } from "react";
import { useQueries } from "@tanstack/react-query";
import { getDashboardSection } from "./api";

const sources = [
  "service-order",
  "customers",
  "financial",
  "cash-flow",
  "best-selling",
  "recentOrders",
];

/** Carrega as origens em paralelo e mantém o cache isolado por montagem do painel. */
export function useDashboard() {
  const { token, logout } = useOutletContext();
  const id = useId();
  const queries = useQueries({
    queries: sources.map((source) => ({
      queryKey: ["dashboard", id, source],
      queryFn: ({ signal }) => getDashboardSection(source, token, signal),
      retry: false,
      gcTime: 0,
      networkMode: "always",
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    })),
  });
  const expired = queries.some((query) => query.error?.status === 401);
  useEffect(() => {
    if (expired) logout();
  }, [expired, logout]);
  const [orders, customers, financial, cash, services, recentOrders] = queries;
  return {
    orders,
    customers,
    financial,
    cash,
    services,
    recentOrders,
    expired,
    busy: queries.some((query) => query.isFetching),
    failed: queries.some((query) => query.isError),
    updatedAt: Math.max(...queries.map((query) => query.dataUpdatedAt)),
    refresh: () =>
      queries.forEach((query) => query.refetch({ cancelRefetch: false })),
  };
}
