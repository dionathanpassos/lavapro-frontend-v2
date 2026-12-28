import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Package,
  ClipboardList,
  CarFront,
  Users,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import logo from "../../assets/brand/lavapro-logo-dark.svg";

const action =
  "flex min-h-11 items-center gap-2 rounded-control px-3 text-sm font-bold hover:bg-sidebar-active";
function Navigation({ onLogout, onClose }) {
  return (
    <>
      <div className="flex items-center justify-between gap-2 pb-4">
        <img className="ml-2 w-28 min-w-0" src={logo} alt="LavaPro" />
        {onClose && (
          <button
            aria-label="Fechar menu"
            className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-sidebar-active"
            onClick={onClose}
          >
            <X size={22} aria-hidden />
          </button>
        )}
      </div>
      <nav
        aria-label="Principal"
        className="border-t border-sidebar-active pt-4"
      >
        <NavLink
          to="/dashboard"
          end
          onClick={onClose}
          className="flex border-l-[3px] border-transparent items-center gap-3 rounded-control p-3 text-sm font-bold hover:bg-sidebar-active aria-[current=page]:border-accent aria-[current=page]:bg-sidebar-active"
        >
          <LayoutDashboard size={18} aria-hidden /> Dashboard
        </NavLink>
        <p className="mt-6 mb-2 px-3 text-xs uppercase tracking-widest font-bold">
          Operação
        </p>
        <NavLink
          to="/customers"
          onClick={onClose}
          className="flex border-l-[3px] border-transparent items-center gap-3 rounded-control p-3 text-sm font-bold hover:bg-sidebar-active aria-[current=page]:border-accent aria-[current=page]:bg-sidebar-active"
        >
          <Users size={18} aria-hidden /> Clientes
        </NavLink>
        <NavLink
          to="/vehicles"
          onClick={onClose}
          className="flex border-l-[3px] border-transparent items-center gap-3 rounded-control p-3 text-sm font-bold hover:bg-sidebar-active aria-[current=page]:border-accent aria-[current=page]:bg-sidebar-active"
        >
          <CarFront size={18} aria-hidden /> Veículos
        </NavLink>
        <NavLink
          to="/service-catalogs"
          onClick={onClose}
          className="flex border-l-[3px] border-transparent items-center gap-3 rounded-control p-3 text-sm font-bold hover:bg-sidebar-active aria-[current=page]:border-accent aria-[current=page]:bg-sidebar-active"
        >
          <Package size={18} aria-hidden /> Produtos e serviços
        </NavLink>
        <NavLink
          to="/service-orders"
          onClick={onClose}
          className="flex border-l-[3px] border-transparent items-center gap-3 rounded-control p-3 text-sm font-bold hover:bg-sidebar-active aria-[current=page]:border-accent aria-[current=page]:bg-sidebar-active"
        >
          <ClipboardList size={18} aria-hidden /> Ordens de serviço
        </NavLink>
      </nav>
      <div className="mt-auto pt-6">
        <div className="border-t border-sidebar-active pt-3">
          <button className={action + " w-full"} onClick={onLogout}>
            <LogOut size={18} aria-hidden /> Sair
          </button>
        </div>
      </div>
    </>
  );
}

export function Sidebar({ onLogout }) {
  const panel = useRef(null);
  const location = useLocation();
  function close() {
    panel.current?.close();
  }
  useEffect(() => {
    close();
  }, [location]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-sidebar p-4 text-surface lg:flex">
        <Navigation onLogout={onLogout} />
      </aside>
      <div className="sticky top-0 z-20 flex items-center justify-between gap-2 bg-sidebar px-4 py-2 text-surface lg:hidden">
        <button
          aria-haspopup="dialog"
          className={action + " bg-sidebar-active"}
          onClick={() => panel.current.showModal()}
        >
          <Menu size={20} aria-hidden /> Menu
        </button>
        <img src={logo} className="w-28 min-w-0" alt="LavaPro" />
      </div>
      <dialog
        ref={panel}
        aria-label="Menu principal"
        className="app-menu fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-surface backdrop:bg-overlay"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="flex h-full w-[min(20rem,85vw)] flex-col overflow-y-auto overscroll-contain bg-sidebar p-4 shadow-xl">
          <Navigation onLogout={onLogout} onClose={close} />
        </div>
      </dialog>
    </>
  );
}
