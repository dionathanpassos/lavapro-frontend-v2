import { ArrowRight, Droplets } from "lucide-react";
import { Link } from "react-router-dom";

function WashBay() {
  return (
    <svg
      viewBox="0 0 480 380"
      aria-hidden="true"
      className="w-full rounded-card bg-heading text-surface"
    >
      <circle cx="240" cy="192" r="151" className="fill-sidebar-active" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M58 315V85Q58 62 81 62H399Q422 62 422 85V315M30 315H450"
          opacity=".28"
        />
        <path d="M113 315V240Q113 217 141 203L166 152Q172 138 193 138H287Q308 138 314 152L339 203Q367 217 367 240V315M142 204H338M113 281H367M163 281V315M317 281V315" />
        <path
          d="M134 231L177 239M346 231L303 239M211 254H269"
          className="stroke-accent"
          strokeWidth="10"
        />
        <path
          d="M135 87L111 122M178 87L161 112M240 87V112M302 87L319 112M345 87L369 122"
          strokeDasharray="5 12"
        />
        <path
          d="M84 168Q104 168 104 146Q104 168 124 168Q104 168 104 190Q104 168 84 168ZM337 55Q365 55 365 24Q365 55 393 55Q365 55 365 86Q365 55 337 55Z"
          className="fill-accent stroke-accent"
        />
      </g>
    </svg>
  );
}
export function Home() {
  return (
    <div className="mx-auto max-w-[1240px] px-5">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-5 sm:py-7">
        <Link
          to="/"
          className="flex items-center gap-1 text-lg font-extrabold tracking-tight text-heading sm:text-2xl"
        >
          <Droplets className="text-primary" aria-hidden="true" />
          LavaPro
        </Link>
        <nav
          aria-label="Acesso"
          className="flex items-center gap-3 text-sm sm:gap-7"
        >
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center font-bold hover:underline"
          >
            Entrar
          </Link>
          <Link to="/register" className="action max-sm:px-3">
            Criar conta
          </Link>
        </nav>
      </header>
      <main className="grid items-center gap-10 py-12 md:grid-cols-2 md:gap-16 md:py-24">
        <div>
          <p className="mb-5 text-xs font-extrabold uppercase tracking-widest text-primary">
            Gestão de lava-rápidos
          </p>
          <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-heading sm:text-5xl lg:text-6xl">
            Seu lava-rápido em ordem, da chegada à entrega.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed">
            Organize a rotina da sua equipe e acompanhe o atendimento de cada
            veículo em um só lugar.
          </p>
          <Link to="/register" className="action mt-8 min-h-12">
            Criar minha conta <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <WashBay />
      </main>
    </div>
  );
}
