const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
/** Formata um valor inteiro em centavos para exibição em reais. */
export function formatMoney(cents) {
  if (!Number.isSafeInteger(cents))
    throw new TypeError("Informe centavos inteiros.");
  return brl.format(cents / 100);
}
/** Remove a máscara antes de armazenar um telefone. */
export function phoneDigits(value) {
  return String(value ?? "").replace(/\D/g, "");
}
/** Aplica a máscara brasileira a números nacionais completos. */
export function formatPhone(value) {
  return phoneDigits(value).replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
}
