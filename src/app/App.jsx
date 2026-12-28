import { useCallback, useState } from "react";
import { Link, Navigate, BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FeedbackProvider } from "../components/Feedback";
import { Home } from "../features/landing/Home";
import { Access } from "../features/auth/Access";
import { AppLayout } from "./layout/AppLayout";
import { Dashboard } from "../features/dashboard/Dashboard";
import { Customers } from "../features/customers/Customers";
import { Orders } from "../features/orders/Orders";
import { Catalog } from "../features/catalog/Catalog";
import { Vehicles } from "../features/vehicles/Vehicles";
const client = new QueryClient();
const sessionKey = "lavapro.token";

function readToken() {
  try {
    return sessionStorage.getItem(sessionKey);
  } catch {
    return null;
  }
}

export function App() {
  const [token, updateToken] = useState(readToken);
  const setToken = useCallback((value) => {
    try {
      if (value) sessionStorage.setItem(sessionKey, value);
      else sessionStorage.removeItem(sessionKey);
    } catch {
      // Com armazenamento bloqueado, a sessão funciona só em memória.
    }
    updateToken(value);
  }, []);
  return (
    <QueryClientProvider client={client}>
      <FeedbackProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/app" element={<Navigate replace to="/dashboard" />} />
            <Route path="/" element={<Home authenticated={Boolean(token)} />} />
            <Route
              path="/login"
              element={
                token ? (
                  <Navigate replace to="/dashboard" />
                ) : (
                  <Access key="login" setToken={setToken} />
                )
              }
            />
            <Route
              path="/register"
              element={<Access key="register" signup />}
            />
            <Route
              path="/"
              element={<AppLayout token={token} setToken={setToken} />}
            >
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="service-catalogs/:id?" element={<Catalog />} />
              <Route path="service-orders/:id?" element={<Orders />} />
              <Route path="vehicles/:id?" element={<Vehicles />} />
              <Route path="customers/:id?" element={<Customers />} />
            </Route>
            <Route
              path="*"
              element={
                <main className="grid min-h-screen place-items-center p-5">
                  <section className="w-full max-w-md rounded-card border border-border bg-surface p-8">
                    <h1 className="text-3xl font-extrabold text-heading">
                      Página não encontrada
                    </h1>
                    <Link className="action mt-6" to="/">
                      Voltar ao início
                    </Link>
                  </section>
                </main>
              }
            />
          </Routes>
        </BrowserRouter>
      </FeedbackProvider>
    </QueryClientProvider>
  );
}
