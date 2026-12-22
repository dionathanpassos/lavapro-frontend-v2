import { ArrowLeft, CarFront, Droplets, Check } from "lucide-react";
import { Link } from "react-router-dom";
import light from "../../assets/brand/lavapro-logo-light.svg";
import dark from "../../assets/brand/lavapro-logo-dark.svg";
import { Card } from "../../components/Controls";
export function Layout({ title, children }) {
  return (
    <main className="access grid min-h-dvh lg:grid-cols-[40%_1fr]">
      <aside className="hidden flex-col items-start bg-sidebar px-[5vw] py-14 text-surface lg:flex">
        <Link to="/">
          <img src={dark} alt="LavaPro" className="h-12" />
        </Link>
        <div className="my-auto w-full max-w-md pb-14">
          <p className="text-[clamp(2.5rem,3.6vw,4rem)] font-extrabold leading-[1.12] tracking-tight">
            Seu lava-rápido{" "}
            <span className="block text-accent">em movimento.</span>
          </p>
          <div className="relative mt-14 flex justify-between before:absolute before:inset-x-8 before:top-7 before:h-0.5 before:bg-accent">
            {[
              [CarFront, "Chegada"],
              [Droplets, "Serviço"],
              [Check, "Entrega"],
            ].map(([Icon, label]) => (
              <div
                key={label}
                className="relative grid w-16 justify-items-center gap-3 text-sm font-semibold"
              >
                <span className="grid size-14 place-items-center rounded-full border-2 border-accent bg-sidebar-active text-accent">
                  <Icon aria-hidden size={26} />
                </span>
                {label}
              </div>
            ))}
          </div>
        </div>
      </aside>
      <div className="flex flex-col items-center justify-center px-5 py-6 sm:py-10">
        <div className="mb-4 flex w-full max-w-[464px] items-center justify-between lg:justify-start">
          <Link to="/" className="lg:!hidden">
            <img src={light} alt="LavaPro" className="h-8" />
          </Link>
          <Link to="/">
            <ArrowLeft aria-hidden size={16} />
            Voltar ao início
          </Link>
        </div>
        <Card>
          <h1 className="text-[26px] font-extrabold leading-8 tracking-tight text-heading sm:text-[32px] sm:leading-[38px]">
            {title}
          </h1>
          {children}
        </Card>
      </div>
    </main>
  );
}
