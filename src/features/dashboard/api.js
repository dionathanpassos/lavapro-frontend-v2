import { z } from "zod";
import { http } from "../../lib/http.js";

const cents = z
  .number()
  .transform((value) => Math.round(value * 100))
  .pipe(z.int());
const summary = z.object({
  monthRevenue: cents,
  todayRevenue: cents,
  averageTicket: cents,
  countPaid: z.int().nonnegative(),
  countRefunded: z.int().nonnegative(),
  revenueByDate: z
    .array(z.object({ date: z.iso.date(), amount: cents }))
    .transform((rows) => rows.sort((a, b) => a.date.localeCompare(b.date))),
});

const count = z.int().nonnegative();
const recentOrder = z.object({
  id: z.int(),
  createdAt: z.iso.datetime({ local: true, offset: true }),
  status: z.string().trim().min(1),
  deletedAt: z.string().nullish(),
  totalAmount: cents.nullish(),
  vehicle: z
    .object({
      plate: z.string().nullish(),
      model: z.string().nullish(),
      customer: z.object({ name: z.string().nullish() }).nullish(),
    })
    .nullish(),
});
const schemas = {
  recentOrders: z
    .object({ content: z.array(recentOrder) })
    .transform(({ content }) =>
      content
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, 10),
    ),
  financial: summary,
  "service-order": z.object({
    totalMonth: count,
    waiting: count,
    inProgress: count,
    ready: count,
    delivered: count,
    canceled: count,
  }),
  customers: z.object({ total: count }),
  "cash-flow": z.object({ income: cents, expense: cents, balance: cents }),
  "best-selling": z
    .array(
      z.object({
        serviceName: z.string().trim().min(1),
        totalSold: count,
      }),
    )
    .transform((rows) => rows.sort((a, b) => b.totalSold - a.totalSold)),
};

/** Consulta uma origem autenticada, valida a resposta e converte reais em centavos. */
export async function getDashboardSection(source, token, signal) {
  const path =
    source === "recentOrders"
      ? "/api/service-orders?size=10&sort=createdAt,DESC"
      : "/api/dashboard/" + source;
  const data = await http(path, {
    method: "GET",
    headers: { Authorization: "Bearer " + token },
    signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
  });
  return schemas[source].parse(data);
}

/** Retorna o resumo financeiro com a série em ordem cronológica. */
export function getFinancial(token, signal) {
  return getDashboardSection("financial", token, signal);
}
