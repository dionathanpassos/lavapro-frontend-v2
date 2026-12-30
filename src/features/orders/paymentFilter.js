export const PAYMENT_FILTER_MAX_ORDERS = 500;
export const PAYMENT_FILTER_MAX_PAGES = 10;
export const PAYMENT_FILTER_PAGE_SIZE = 50;

export const PAYMENT_FILTER_TOO_LARGE = "PAYMENT_FILTER_TOO_LARGE";
export const PAYMENT_FILTER_STALE = "PAYMENT_FILTER_STALE";

/** Normaliza a etapa exibida da OS (cancelamento lógico ou grafia legada). */
export function orderStageKey(order) {
  return order.deletedAt || order.status === "CANCELED"
    ? "CANCELLED"
    : order.status;
}

/** Cria um erro estruturado para limites e inconsistências da busca controlada. */
function makeFilterError(code, message, total) {
  const err = new Error(message);
  err.code = code;
  if (total != null) err.total = total;
  return err;
}

/**
 * Busca páginas controladas por busca e período (sem filtrar etapa na origem).
 * Recusa consultas acima do limite sem retornar resultados parciais.
 */
export async function fetchAllOrdersForPayment(
  loadPage,
  filters,
  signal,
  {
    maxOrders = PAYMENT_FILTER_MAX_ORDERS,
    maxPages = PAYMENT_FILTER_MAX_PAGES,
    pageSize = PAYMENT_FILTER_PAGE_SIZE,
  } = {},
) {
  const first = await loadPage(
    { ...filters, number: 0, size: pageSize },
    signal,
  );
  const totalElements = first.totalElements;
  const totalPages = first.totalPages;

  if (totalElements > maxOrders || totalPages > maxPages) {
    throw makeFilterError(
      PAYMENT_FILTER_TOO_LARGE,
      `Este período tem ${totalElements} OS (limite: ${maxOrders}). Selecione um intervalo menor para filtrar por pagamento.`,
      totalElements,
    );
  }

  if (totalPages <= 1) return first.content;

  const restPages = [];
  for (let p = 1; p < totalPages; p++) restPages.push(p);

  const byId = new Map();
  for (const item of first.content) byId.set(item.id, item);

  const batchSize = 3;
  for (let i = 0; i < restPages.length; i += batchSize) {
    if (signal?.aborted) {
      throw makeFilterError("ABORTED", "Consulta cancelada.");
    }
    const batch = restPages.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map((number) =>
        loadPage({ ...filters, number, size: pageSize }, signal),
      ),
    );
    for (const page of results) {
      if (page.totalElements !== totalElements) {
        throw makeFilterError(
          PAYMENT_FILTER_STALE,
          "Os registros mudaram durante a busca. Tente novamente.",
          page.totalElements,
        );
      }
      for (const item of page.content) byId.set(item.id, item);
    }
  }

  return Array.from(byId.values());
}

/**
 * Filtra localmente por pagamento, calcula totais por etapa antes da paginação
 * e mantém registros com isPaid nulo/ausente fora de "paid" e "unpaid".
 */
export function filterOrdersByPayment(
  orders,
  payment,
  status = "",
  number = 0,
  size = 10,
) {
  const expected =
    payment === "paid" ? true : payment === "unpaid" ? false : null;
  const stageCounts = {
    "": 0,
    WAITING: 0,
    IN_PROGRESS: 0,
    READY: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };
  let unknownTotal = 0;
  let unknownCount = 0;
  const matchingPayment = [];

  for (const order of orders) {
    const stage = orderStageKey(order);
    const matchesStage = !status || stage === status;
    if (order.isPaid == null) {
      if (stage !== "CANCELLED") {
        unknownTotal += 1;
        if (matchesStage) unknownCount += 1;
      }
      continue;
    }
    if (expected === false && stage === "CANCELLED") continue;
    if (expected === null || order.isPaid === expected) {
      matchingPayment.push(order);
      stageCounts[""] += 1;
      if (stage in stageCounts) stageCounts[stage] += 1;
    }
  }

  const filtered = status
    ? matchingPayment.filter((order) => orderStageKey(order) === status)
    : matchingPayment;

  const totalElements = filtered.length;
  const totalPages = totalElements ? Math.ceil(totalElements / size) : 0;
  const safePage = totalPages
    ? Math.min(Math.max(0, number), totalPages - 1)
    : 0;
  const start = safePage * size;

  return {
    content: filtered.slice(start, start + size),
    number: safePage,
    totalPages,
    totalElements,
    first: safePage === 0,
    last: totalPages === 0 || safePage >= totalPages - 1,
    stageCounts,
    unknownCount,
    unknownTotal,
  };
}
