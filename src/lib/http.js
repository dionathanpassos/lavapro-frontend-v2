const base = (
  import.meta.env
    ? import.meta.env.VITE_API_URL ||
      "https://api.lavapro.dionathanpassos.com.br"
    : ""
).replace(/\/+$/, "");
export class HttpError extends Error {
  constructor(status, data) {
    super(`Falha HTTP ${status}`);
    this.status = status;
    this.data = data;
  }
}
/**
 * Executa uma requisição relativa à base configurada. Aceita cancelamento por signal.
 * @param {string} path Caminho da API
 * @param {RequestInit & {json?: unknown}} options Opções de fetch e corpo JSON opcional
 * @returns {Promise<unknown>} JSON, texto ou null para resposta vazia
 */
export async function http(path, { json, ...options } = {}) {
  if (!/^\/?[\w.-]/.test(path) || path.includes("://") || path.includes("\\"))
    throw new TypeError("Use um caminho relativo.");
  const headers = new Headers(options.headers);
  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
    options.body = JSON.stringify(json);
  }
  const response = await fetch(base + "/" + path.replace(/^\//, ""), {
    ...options,
    headers,
  });
  const text = await response.text();
  let data = text || null;
  if (text && response.headers.get("content-type")?.includes("json")) {
    try {
      data = JSON.parse(text);
    } catch (error) {
      if (response.ok) throw error;
    }
  }
  if (!response.ok) throw new HttpError(response.status, data);
  return data;
}
