import test from "node:test";
import assert from "node:assert/strict";
import { formatMoney, formatPhone, phoneDigits } from "./format.js";
import { http, HttpError } from "./http.js";
test("centavos positivos, negativos e zero em reais", () => {
  assert.equal(formatMoney(105099).replace(/\s/g, ""), "R$1.050,99");
  assert.equal(formatMoney(-1).replace(/\s/g, ""), "-R$0,01");
  assert.match(formatMoney(0), /0,00$/);
  assert.throws(() => formatMoney(1.5), TypeError);
});
test("telefone mantém zeros e separa máscara do valor salvo", () => {
  for (const phone of ["(11) 90000-0001", "(21) 3000-0022"])
    assert.equal(formatPhone(phoneDigits(phone)), phone);
  assert.equal(phoneDigits(" 01-02A"), "0102");
});
test("cliente envia JSON e aceita resposta sem conteúdo", async (t) => {
  const request = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 204 }),
  );
  assert.equal(
    await http("/example", { method: "POST", json: { a: 1 } }),
    null,
  );
  const [path, opts] = request.mock.calls[0].arguments;
  assert.equal(path, "/example");
  assert.equal(opts.headers.get("Content-Type"), "application/json");
  assert.equal(opts.body, '{"a":1}');
});
test("preserva status e detalhes de erro", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ detail: "inválido" }, { status: 422 }),
  );
  await assert.rejects(
    http("example"),
    (e) =>
      e instanceof HttpError &&
      e.status === 422 &&
      e.data.detail === "inválido",
  );
});
test("recusa destinos externos antes de enviar", async () => {
  await assert.rejects(http("https://example.org"), TypeError);
});
