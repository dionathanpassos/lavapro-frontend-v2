import { z } from "zod";
const email = z
  .string()
  .trim()
  .min(1, "Informe o e-mail.")
  .pipe(z.email("Digite um e-mail válido, como nome@exemplo.com."));
export const credentials = z.object({
  email,
  password: z.string().min(1, "Digite a senha."),
});
export const personal = z.object({
  name: z.string().trim().min(1, "Informe seu nome."),
  ...credentials.shape,
});
export const company = z.object({
  companyName: z.string().trim().min(1, "Informe o nome do lava-rápido."),
  companyEmail: email,
});
export const refused =
  "E-mail ou senha incorretos. Confira o e-mail e use Mostrar senha para revisar o que digitou.";
export const duplicate =
  "Este e-mail já está em uso. Confira os e-mails informados ou entre na sua conta.";
export const uncertain =
  "Não conseguimos confirmar o cadastro. Tente entrar antes de enviar de novo.";
export function failure(error, signup) {
  const { status, data } = error;
  if (!signup && [400, 401, 403].includes(status)) return { message: refused };
  if (signup) {
    const fields = {};
    const errors = data?.fieldErrors;
    for (const key of [
      ...Object.keys(personal.shape),
      ...Object.keys(company.shape),
    ]) {
      const raw = Array.isArray(errors)
        ? errors.find((e) => e?.field === key)?.message
        : errors?.[key];
      if (!raw) continue;
      const detail = Array.isArray(raw) ? raw[0] : raw;
      const minimum =
        typeof detail === "string" &&
        detail.match(
          /(?:mínimo (?:de )?|pelo menos |ao menos |at least |minimum (?:of )?)(\d+) (?:caracteres|characters)/i,
        );
      fields[key] =
        key === "password" && minimum
          ? "Use pelo menos " + minimum[1] + " caracteres."
          : /email/i.test(key) &&
              (status === 409 || /uso|cadastrad|already|exist/i.test(detail))
            ? "Este e-mail já está em uso."
            : "Confira este campo e tente novamente.";
    }
    if (Object.keys(fields).length) return { fields };
    if (
      status === 409 ||
      /e-?mail.*(uso|cadastrad|already|exist)/i.test(data?.message)
    )
      return { message: duplicate };
    if (!status || status >= 500 || status === 408)
      return { message: uncertain };
  }
  return {
    message:
      !status &&
      ["TypeError", "TimeoutError", "AbortError"].includes(error.name)
        ? "Confira sua conexão e tente entrar de novo."
        : "Não foi possível concluir. Tente novamente.",
  };
}
