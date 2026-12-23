import { Navigate, Outlet } from "react-router-dom";
import { Header } from "./Header";
import { useCallback, useState } from "react";
import { Sidebar } from "./Sidebar";

export function AppLayout({ token, setToken }) {
  const [headerTarget, setHeaderTarget] = useState(null);
  const logout = useCallback(() => setToken(null), [setToken]);
  if (!token) return <Navigate replace to="/login" />;
  return (
    <div className="min-h-screen bg-canvas text-text lg:grid lg:grid-cols-[236px_minmax(0,1fr)]">
      <Sidebar onLogout={logout} />
      <main className="mx-auto w-full min-w-0 max-w-[1204px] space-y-4 px-4 py-6 tabular-nums [overflow-wrap:anywhere] sm:p-8 lg:py-6 [&_:focus-visible]:outline-primary">
        <Header ref={setHeaderTarget} />
        <Outlet context={{ token, logout, headerTarget }} />
      </main>
    </div>
  );
}
