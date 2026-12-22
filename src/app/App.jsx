import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FeedbackProvider } from "../components/Feedback";
import { Home } from "../features/landing/Home";
import { Access } from "../features/auth/Access";
const client = new QueryClient();
export function App() {
  return (
    <QueryClientProvider client={client}>
      <FeedbackProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Access title="Entrar" />} />
            <Route path="/register" element={<Access title="Criar conta" />} />
            <Route
              path="*"
              element={<Access title="Página não encontrada" missing />}
            />
          </Routes>
        </BrowserRouter>
      </FeedbackProvider>
    </QueryClientProvider>
  );
}
