import { CircleAlert, LoaderCircle } from "lucide-react";
export function Card({ children, wide = false }) {
  return (
    <section
      className={`w-full rounded-card border border-border bg-surface p-4 ${wide ? "min-w-0 sm:p-6" : "max-w-[464px] sm:p-8"}`}
    >
      {children}
    </section>
  );
}
export function Button({ children, busy = false, ...props }) {
  return (
    <button
      {...props}
      disabled={busy}
      className="action w-full text-base enabled:hover:bg-heading disabled:bg-canvas disabled:text-support"
    >
      {busy && <LoaderCircle aria-hidden className="animate-spin" size={18} />}
      {children}
    </button>
  );
}
export function Input({ label, error, help, children, ...props }) {
  const id = props.name;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          id={id}
          aria-invalid={!!error}
          aria-describedby={error || help ? id + "-hint" : undefined}
          className={`h-11 w-full rounded-control border bg-surface px-3 text-base disabled:bg-canvas disabled:text-support read-only:bg-canvas ${error ? "border-danger" : "border-support"} ${children ? "pr-12" : ""}`}
        />
        {children}
      </div>
      {(error || help) && (
        <div id={id + "-hint"} className="mt-2 space-y-1 text-sm">
          {error && (
            <p role="alert" className="flex gap-2 font-semibold text-danger">
              <CircleAlert aria-hidden size={16} className="mt-0.5 shrink-0" />
              {error.message}
            </p>
          )}
          {help && <p className="text-support">{help}</p>}
        </div>
      )}
    </div>
  );
}
