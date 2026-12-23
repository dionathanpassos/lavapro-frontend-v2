import test from "node:test";
import assert from "node:assert/strict";
import { getFinancial } from "./api.js";

const example = {
  monthRevenue: 764.99,
  todayRevenue: 0,
  averageTicket: 255,
  countPaid: 3,
  countRefunded: 0,
  revenueByDate: [
    { date: "2026-12-20", amount: 404.99 },
    { date: "2026-12-18", amount: 120 },
  ],
};
function load() {
  return getFinancial("simulation", new AbortController().signal);
}
test("consulta autenticada preserva totais, zeros e lacunas em ordem civil", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ ...example, extra: true }),
  );
  assert.deepEqual(await load(), {
    ...example,
    monthRevenue: 76499,
    averageTicket: 25500,
    revenueByDate: [
      { date: "2026-12-18", amount: 12000 },
      { date: "2026-12-20", amount: 40499 },
    ],
  });
  const [path, opts] = request.mock.calls[0].arguments;
  assert.equal(path, "/api/dashboard/financial");
  assert.equal(opts.method, "GET");
  assert.equal(opts.headers.get("Authorization"), "Bearer simulation");
});
test("aceita série vazia, rejeita ausência, data inválida e contagem fracionária", async (t) => {
  let payload = { ...example, revenueByDate: [] };
  t.mock.method(globalThis, "fetch", async () => Response.json(payload));
  assert.deepEqual((await load()).revenueByDate, []);
  for (const invalid of [
    { todayRevenue: null },
    { monthRevenue: undefined },
    { countPaid: 0.5 },
    { revenueByDate: [{ date: "2026-02-30", amount: 0 }] },
  ]) {
    payload = { ...example, ...invalid };
    await assert.rejects(load(), { name: "ZodError" });
  }
});
test("preserva 401 para encerrar sessão", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({}, { status: 401 }),
  );
  await assert.rejects(load(), { status: 401 });
});
test("rejeita resumo aninhado ou ausente", async (t) => {
  let payload;
  t.mock.method(globalThis, "fetch", async () => Response.json(payload));
  for (payload of [{ financial: example }, {}, null, { financial: null }]) {
    await assert.rejects(load(), { name: "ZodError" });
  }
});
