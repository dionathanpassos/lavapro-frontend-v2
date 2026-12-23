import { useState } from "react";
import { Link, Navigate, BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FeedbackProvider } from "../components/Feedback";
import { Home } from "../features/landing/Home";
import { Access } from "../features/auth/Access";
import { Dashboard } from "../features/dashboard/Dashboard";
const client = new QueryClient();
export function App() {
  const [token, setToken] = useState(null);
  return (
    <QueryClientProvider client={client}>
      <FeedbackProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/login"
              element={<Access key="login" setToken={setToken} />}
            />
            <Route
              path="/register"
              element={<Access key="register" signup />}
            />
            <Route
              path="/app"
              element={
                token ? (
                  <Dashboard token={token} setToken={setToken} />
                ) : (
                  <Navigate replace to="/login" />
                )
              }
            />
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
