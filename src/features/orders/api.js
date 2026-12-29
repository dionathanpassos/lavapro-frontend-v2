import { z } from "zod";
import { http } from "../../lib/http";
import { changeVehicle, getVehicles } from "../vehicles/api";
import { fetchAllOrdersForPayment } from "./paymentFilter";
const path = "/api/service-orders";
const money = z
  .number()
  .transform((n) => Math.round(n * 100))
  .pipe(z.int());
const order = z.object({
  id: z.int(),
  createdAt: z.string(),
  status: z.string(),
  totalAmount: money.nullish(),
  deletedAt: z.string().nullish(),
  observations: z.string().nullish(),
  isPaid: z.boolean().nullish(),
  vehicle: z.object({
    plate: z.string(),
    model: z.string(),
    brand: z.string().nullish(),
    year: z.int().nullish(),
    color: z.string().nullish(),
    customer: z.object({ name: z.string(), phone: z.string().nullish() }),
  }),
});
const detail = order.extend({
  items: z.array(
    z.object({
      id: z.int(),
      serviceName: z.string(),
      serviceCatalogId: z.int().nullish(),
      quantity: z.number(),
      unitPrice: money,
      totalPrice: money,
    }),
  ),
  payments: z.array(
    z.object({
      id: z.int(),
      paymentMethod: z.string(),
      paymentStatus: z.string(),
      amount: money,
      paidAt: z.string().nullish(),
      createdAt: z.string(),
      canceledAt: z.string().nullish(),
    }),
  ),
});
const page = z.object({
  content: z.array(order),
  number: z.int(),
  totalPages: z.int(),
  totalElements: z.int(),
  first: z.boolean(),
  last: z.boolean(),
});
const headers = (token) => ({ Authorization: "Bearer " + token });
/** Consulta a ficha ou uma página filtrada por criação, etapa e busca. */
export async function getOrders(
  token,
  id,
  { number, term, status, startDate, endDate, size = 10 },
  signal,
) {
  const params = new URLSearchParams({
    page: String(number),
    size: String(size),
    sort: "createdAt,DESC",
  });
  for (const [key, value] of Object.entries({
    search: term,
    status,
    startDate,
    endDate,
  }))
    if (value) params.set(key, value);
  return (id ? detail : page).parse(
    await http(id ? path + "/" + encodeURIComponent(id) : path + "?" + params, {
      headers: headers(token),
      signal,
    }),
  );
}
/** Busca controlada por busca e período (sem etapa) para filtro local de pagamento. */
export function getOrdersDataset(token, { term, startDate, endDate }, signal) {
  return fetchAllOrdersForPayment(
    (params, innerSignal) =>
      getOrders(token, null, { ...params, status: "" }, innerSignal),
    { term, startDate, endDate },
    signal,
  );
}
/** Executa uma operação explícita sem repetir envios. */
export async function changeOrder(token, { action, id, values, target }) {
  if (action === "vehicle") {
    const vehicle = await changeVehicle(token, { values });
    return getVehicles(token, vehicle.id, { number: 0 });
  }
  const url = path + "/" + id;
  const [method, endpoint] = {
    open: ["POST", path],
    notes: ["PUT", url],
    cancelOrder: ["PATCH", url + "/cancel"],
    start: ["PATCH", url + "/start"],
    finish: ["PATCH", url + "/finish"],
    deliver: ["PATCH", url + "/deliver"],
    add: ["POST", url + "/items"],
    edit: ["PATCH", "/api/service-order-items/" + target],
    remove: ["DELETE", "/api/service-order-items/" + target + "/delete"],
    pay: ["POST", "/api/payments"],
    cancelPayment: ["PATCH", "/api/payments/" + target + "/cancel"],
  }[action];
  const data = await http(endpoint, {
    method,
    headers: headers(token),
    json: values,
  });
  if (action === "open") return z.object({ id: z.int() }).parse(data);
}
