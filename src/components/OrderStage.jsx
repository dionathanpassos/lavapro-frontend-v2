import {
  Ban,
  CheckCheck,
  CircleCheck,
  CircleDashed,
  Clock,
  LoaderCircle,
} from "lucide-react";

export const stages = {
  WAITING: "Aguardando",
  IN_PROGRESS: "Em andamento",
  READY: "Pronta para retirada",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelada",
};

const styles = new Map([
  ["WAITING", [Clock, "waiting"]],
  ["IN_PROGRESS", [LoaderCircle, "progress"]],
  ["READY", [CircleCheck, "ready"]],
  ["DELIVERED", [CheckCheck, "delivered"]],
  ["CANCELLED", [Ban, "cancelled"]],
]);

export function Stage({ o }) {
  const status =
    o.deletedAt || o.status === "CANCELED" ? "CANCELLED" : o.status;
  const [Icon, tone] = styles.get(status) ?? [CircleDashed];
  return (
    <span
      className="inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-canvas px-2.5 py-1 text-[13px] font-semibold text-heading"
      style={
        tone
          ? {
              color: `var(--order-${tone})`,
              backgroundColor: `var(--order-${tone}-bg)`,
            }
          : undefined
      }
    >
      <Icon size={16} aria-hidden />
      {tone ? stages[status] : status}
    </span>
  );
}
