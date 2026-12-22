import { Link } from "react-router-dom";
export function Access({ title, missing }) {
  return (
    <main className="grid min-h-screen place-items-center p-5">
      <section className="w-full max-w-md rounded-card border border-border bg-surface p-8">
        <h1 className="text-3xl font-extrabold text-heading">{title}</h1>
        {!missing && (
          <p className="mt-3">Este acesso ainda está em desenvolvimento.</p>
        )}
        <Link className="action mt-6" to="/">
          Voltar ao início
        </Link>
      </section>
    </main>
  );
}
