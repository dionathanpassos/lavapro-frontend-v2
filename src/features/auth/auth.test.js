import test from "node:test";
import assert from "node:assert/strict";
import {
  personal,
  company,
  failure,
  refused,
  uncertain,
  duplicate,
} from "./model.js";
import { login, registerAccount } from "./api.js";
const sample = {
  name: "Exemplo",
  email: "ana@example.com",
  password: "x",
  companyName: "Loja",
  companyEmail: "loja@example.com",
};
test("exige os cinco campos e aceita senha sem mínimo presumido", () => {
  const schema = personal.extend(company.shape);
  assert.deepEqual(schema.parse(sample), sample);
  for (const key of Object.keys(sample))
    assert.equal(schema.safeParse({ ...sample, [key]: "" }).success, false);
  assert.equal(
    schema.safeParse({ ...sample, companyEmail: "invalido" }).success,
    false,
  );
});
test("cadastro simulado envia só os cinco campos e login exige token", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({}),
  );
  await registerAccount({ ...sample, copy: true });
  await assert.rejects(login(sample), /sem token/);
  for (const [i, route, expected] of [
    [0, "register", sample],
    [1, "login", { email: sample.email, password: sample.password }],
  ]) {
    const [path, opts] = mock.mock.calls[i].arguments;
    assert.equal(path, "/api/auth/" + route);
    assert.equal(opts.method, "POST");
    assert.deepEqual(JSON.parse(opts.body), expected);
  }
});
test("mensagens seguras por contexto e regra informada pelo servidor", () => {
  assert.equal(failure({ status: 401 }, false).message, refused);
  assert.equal(failure({ status: 409 }, true).message, duplicate);
  assert.equal(failure(new TypeError(), true).message, uncertain);
  assert.deepEqual(
    failure(
      {
        status: 422,
        data: {
          fieldErrors: {
            password: "mínimo de 10 caracteres",
            stack: "interno",
          },
        },
      },
      true,
    ).fields,
    { password: "Use pelo menos 10 caracteres." },
  );
});
test("400 Email em utilização sem campo só identifica o endereço quando é único", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(
      {
        status: 400,
        error: "Bad Request",
        message: "Email em utilização",
        fieldErrors: null,
      },
      { status: 400 },
    ),
  );
  await assert.rejects(registerAccount(sample), (error) => {
    assert.deepEqual(failure(error, true), { message: duplicate });
    assert.match(failure(error, true, true).fields.email, /já está em uso/);
    assert.deepEqual(failure(error, false), { message: refused });
    return true;
  });
});
test("prioriza o campo indicado e mantém outros erros separados", () => {
  assert.deepEqual(
    Object.keys(
      failure(
        {
          status: 400,
          data: { fieldErrors: { companyEmail: "Email em utilização" } },
        },
        true,
      ).fields,
    ),
    ["companyEmail"],
  );
  assert.notEqual(
    failure({ status: 400, data: { message: "Email inválido" } }, true).message,
    duplicate,
  );
});
