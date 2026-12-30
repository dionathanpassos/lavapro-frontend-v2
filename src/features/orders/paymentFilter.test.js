import test from "node:test";
import assert from "node:assert/strict";
import {
  PAYMENT_FILTER_STALE,
  PAYMENT_FILTER_TOO_LARGE,
  fetchAllOrdersForPayment,
  filterOrdersByPayment,
} from "./paymentFilter.js";

function makeOrder(id, status, isPaid, extra = {}) {
  return { id, status, isPaid, ...extra };
}

test("fetchAllOrdersForPayment fetches all pages within limit without status filter", async () => {
  const calls = [];
  const dataset = Array.from({ length: 5 }, (_, i) =>
    makeOrder(i + 1, i % 2 === 0 ? "WAITING" : "READY", i < 3),
  );
  const loadPage = async (params) => {
    calls.push(params);
    const start = params.number * params.size;
    return {
      content: dataset.slice(start, start + params.size),
      number: params.number,
      totalPages: Math.ceil(dataset.length / params.size),
      totalElements: dataset.length,
    };
  };

  const result = await fetchAllOrdersForPayment(
    loadPage,
    { term: "ana", startDate: "2026-12-01", endDate: "2026-12-29" },
    undefined,
    { pageSize: 2, maxPages: 5, maxOrders: 10 },
  );

  assert.equal(result.length, 5);
  assert.deepEqual(
    calls.map((c) => c.number),
    [0, 1, 2],
  );
  assert.ok(calls.every((c) => !("status" in c)));
});

test("fetchAllOrdersForPayment refuses queries above maxOrders without partial results", async () => {
  let called = 0;
  const loadPage = async () => {
    called += 1;
    return {
      content: [makeOrder(1, "WAITING", false)],
      number: 0,
      totalPages: 11,
      totalElements: 501,
    };
  };

  await assert.rejects(
    () => fetchAllOrdersForPayment(loadPage, { term: "" }),
    (err) => err.code === PAYMENT_FILTER_TOO_LARGE && err.total === 501,
  );
  assert.equal(called, 1);
});

test("fetchAllOrdersForPayment rejects when totalElements changes mid-fetch", async () => {
  const loadPage = async (params) => ({
    content: [makeOrder(params.number + 1, "WAITING", true)],
    number: params.number,
    totalPages: 2,
    totalElements: params.number === 0 ? 4 : 5,
  });

  await assert.rejects(
    () =>
      fetchAllOrdersForPayment(loadPage, { term: "" }, undefined, {
        pageSize: 2,
        maxPages: 5,
        maxOrders: 10,
      }),
    (err) => err.code === PAYMENT_FILTER_STALE,
  );
});

test("filterOrdersByPayment excludes null/undefined isPaid and counts stages before local pagination", () => {
  const orders = [
    makeOrder(1, "WAITING", true),
    makeOrder(2, "WAITING", false),
    makeOrder(3, "WAITING", null),
    makeOrder(4, "IN_PROGRESS", false),
    makeOrder(5, "READY", undefined),
    makeOrder(6, "DELIVERED", false),
    makeOrder(7, "CANCELED", false),
    makeOrder(8, "WAITING", false, { deletedAt: "2026-12-29T10:00:00Z" }),
  ];

  const unpaidAll = filterOrdersByPayment(orders, "unpaid", "", 0, 2);
  assert.equal(unpaidAll.totalElements, 3);
  assert.equal(unpaidAll.totalPages, 2);
  assert.equal(unpaidAll.content.length, 2);
  assert.equal(unpaidAll.unknownTotal, 2);
  assert.equal(unpaidAll.unknownCount, 2);
  assert.deepEqual(unpaidAll.stageCounts, {
    "": 3,
    WAITING: 1,
    IN_PROGRESS: 1,
    READY: 0,
    DELIVERED: 1,
    CANCELLED: 0,
  });

  const unpaidWaiting = filterOrdersByPayment(
    orders,
    "unpaid",
    "WAITING",
    5,
    2,
  );
  assert.equal(unpaidWaiting.number, 0);
  assert.deepEqual(
    unpaidWaiting.content.map((o) => o.id),
    [2],
  );
  assert.equal(unpaidWaiting.unknownCount, 1);
  assert.equal(unpaidWaiting.unknownTotal, 2);
  assert.equal(unpaidWaiting.stageCounts[""], 3);

  const paid = filterOrdersByPayment(orders, "paid", "", 0, 10);
  assert.deepEqual(
    paid.content.map((o) => o.id),
    [1],
  );
  assert.equal(paid.stageCounts.WAITING, 1);
  assert.equal(paid.unknownTotal, 2);
});
