import { z } from "zod";
import { http } from "../../lib/http";
import { phoneDigits } from "../../lib/format";

const customer = z.object({
  id: z.int(),
  name: z.string(),
  phone: z.string().nullish(),
  createdAt: z.string(),
  updatedAt: z.string().nullish(),
  deletedAt: z.string().nullish(),
});
const page = z.object({
  content: z.array(customer),
  number: z.int(),
  totalPages: z.int(),
  totalElements: z.int(),
  first: z.boolean(),
  last: z.boolean(),
});
const detail = customer.extend({
  vehicles: z.array(
    z.object({
      id: z.int(),
      plate: z.string(),
      model: z.string().nullish(),
      brand: z.string().nullish(),
      color: z.string().nullish(),
      year: z.union([z.string(), z.number()]).nullish(),
    }),
  ),
});
const path = "/api/customers";
const headers = (token) => ({ Authorization: "Bearer " + token });

/** Consulta uma página ou uma única ficha, cancelando buscas obsoletas. */
export async function getCustomers(token, id, { number, term, sort }, signal) {
  const params = new URLSearchParams({ page: String(number), size: "10" });
  if (term)
    params.set(
      "search",
      /^[\d\s()+.-]+$/.test(term) && phoneDigits(term)
        ? phoneDigits(term)
        : term,
    );
  if (sort) params.set("sort", sort);
  const url = id ? path + "/" + encodeURIComponent(id) : path + "?" + params;
  return (id ? detail : page).parse(
    await http(url, { headers: headers(token), signal }),
  );
}

/** Grava somente os campos de contato ou solicita a exclusão lógica. */
export async function changeCustomer(token, { id, values }) {
  const result = await http(id != null ? path + "/" + id : path, {
    headers: headers(token),
    method: !values ? "DELETE" : id != null ? "PUT" : "POST",
    json: values,
  });
  if (id == null) return z.object({ id: z.int() }).parse(result);
}
