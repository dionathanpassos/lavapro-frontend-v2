import { NavLink } from "react-router-dom";
import { LayoutDashboard, LogOut } from "lucide-react";
import logo from "../../assets/brand/lavapro-logo-dark.svg";

export function Sidebar({ onLogout }) {
  return (
    <aside className="flex items-center gap-2 justify-between bg-sidebar px-4 py-3 text-surface lg:sticky lg:top-0 lg:gap-0 lg:h-screen lg:flex-col lg:items-stretch lg:justify-start lg:py-4">
      <img
        className="h-auto w-32 min-w-0 max-w-full lg:ml-2 lg:w-28 lg:self-start"
        src={logo}
        alt="LavaPro"
      />
      <nav aria-label="Principal" className="hidden lg:block">
        <p className="mt-4 border-t border-sidebar-active px-2 pt-5 text-[10px] font-extrabold uppercase tracking-widest text-border">
          Visão geral
        </p>
        <NavLink
          to="/app"
          end
          className="mt-2 flex border-l-[3px] border-transparent items-center gap-3 rounded-control p-3 text-sm font-bold hover:bg-sidebar-active aria-[current=page]:border-accent aria-[current=page]:bg-sidebar-active"
        >
          <LayoutDashboard size={16} aria-hidden />
          Dashboard
        </NavLink>
      </nav>
      <button
        className="flex min-h-11 items-center gap-2 rounded-control px-3 text-sm font-bold hover:bg-sidebar-active lg:mt-auto"
        onClick={onLogout}
      >
        <LogOut size={18} aria-hidden />
        Sair
      </button>
    </aside>
  );
}
