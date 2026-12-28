import { z } from "zod";
import { http } from "../../lib/http";

const path = "/api/service-catalogs";
const headers = (token) => ({ Authorization: "Bearer " + token });
const item = z.object({
  id: z.int(),
  name: z.string(),
  type: z.enum(["PRODUCT", "SERVICE"]),
  price: z.number().transform((value) => Math.round(value * 100)),
  active: z.boolean(),
  description: z.string().nullish(),
  createdAt: z.string(),
});
const page = z.object({
  content: z.array(item),
  number: z.int(),
  totalPages: z.int(),
  totalElements: z.int(),
  first: z.boolean(),
  last: z.boolean(),
});

/** Busca a ficha ou a página filtrada e converte reais para centavos. */
export async function getCatalog(
  token,
  id,
  { number, term, sort, status, type },
  signal,
) {
  const params = new URLSearchParams({
    page: String(number),
    size: "10",
    sort,
  });
  if (term) params.set("search", term);
  if (status) params.set("status", status);
  if (type) params.set("type", type);
  const url = id ? path + "/" + encodeURIComponent(id) : path + "?" + params;
  return (id ? item : page).parse(
    await http(url, { headers: headers(token), signal }),
  );
}

/** Envia os quatro campos do formulário ou altera apenas a disponibilidade. */
export async function changeCatalog(token, { id, values, active }) {
  const url = id == null ? path : path + "/" + id;
  if (active !== undefined) {
    await http(url + (active ? "/activate" : "/deactivate"), {
      method: "PATCH",
      headers: headers(token),
    });
    return;
  }
  await http(url, {
    method: id == null ? "POST" : "PATCH",
    headers: headers(token),
    json: { ...values, price: values.price / 100 },
  });
}
