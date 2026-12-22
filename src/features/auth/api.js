import { http } from "../../lib/http.js";

/** Envia credenciais e retorna somente o token da sessão. */
export async function login({ email, password }) {
  const data = await http("/api/auth/login", {
    method: "POST",
    json: { email, password },
    signal: AbortSignal.timeout(20000),
  });
  if (typeof data?.token !== "string" || !data.token.trim())
    throw new Error("Resposta sem token");
  return data.token;
}

/** Envia somente os cinco campos de cadastro, sem iniciar sessão. */
export async function registerAccount({
  name,
  email,
  password,
  companyName,
  companyEmail,
}) {
  await http("/api/auth/register", {
    method: "POST",
    json: { name, email, password, companyName, companyEmail },
    signal: AbortSignal.timeout(20000),
  });
}
