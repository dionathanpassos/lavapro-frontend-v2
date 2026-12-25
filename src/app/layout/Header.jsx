import { createPortal } from "react-dom";
import { useOutletContext } from "react-router-dom";

export function Header({ ref }) {
  return (
    <header
      ref={ref}
      className="flex flex-wrap items-center justify-between gap-3"
    />
  );
}

// A página preenche o cabeçalho persistente sem duplicar o estado das ações.
export function HeaderContent({ section, title, status, children }) {
  const { headerTarget } = useOutletContext();
  if (!headerTarget) return null;
  return createPortal(
    <>
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-primary">
          {section}
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-heading md:text-[2rem] md:leading-tight">
          {title}
        </h1>
        {status && (
          <p
            role="status"
            className="mt-1 min-h-5 text-xs sm:text-sm text-support"
          >
            {status}
          </p>
        )}
      </div>
      {children}
    </>,
    headerTarget,
  );
}
