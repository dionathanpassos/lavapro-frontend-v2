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

/** Consulta o resumo autenticado e normaliza os reais em centavos na entrada. */
export async function getFinancial(token, signal) {
  const data = await http("/api/dashboard/financial", {
    method: "GET",
    headers: { Authorization: "Bearer " + token },
    signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
  });
  return summary.parse(data);
}
