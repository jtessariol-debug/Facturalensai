import { test, expect } from "vitest";
import {
  seed,
  available,
  sell,
  metrics,
  day,
  purchase,
  sample,
  registerSerial,
  transaction,
  qty,
} from "./app/core";
import { transfer, compensate, plan, payLoan } from "./app/retail";
import { forecast } from "./app/analysis";
test("stock pendiente, serie única y venta con devolución", () => {
  const d = seed(),
    p = d.products[0],
    wh = d.warehouses[0],
    n = available(d, p, wh),
    f = sample();
  f.lines.forEach((l) => {
    l.link = l.sku;
    l.serials = "";
  });
  purchase(d, f, wh, "Prueba");
  expect(available(d, p, wh)).toBe(n);
  const sn = d.serials.find(
    (r) => r.sku === p.sku && r.status === "Pendiente",
  )!;
  expect(() => registerSerial(d, sn, d.serials[0].code)).toThrow();
  registerSerial(d, sn, "test-1");
  expect(available(d, p, wh)).toBe(n + 1);
  const before = metrics(d).stats;
  sell(
    d,
    [{ sku: p.sku, n: 1, serial: "TEST-1", discount: 0 }],
    wh,
    "Ana",
    "Efectivo",
    0,
    "Ana",
  );
  const id = d.docs.at(-1)!.id;
  expect(sn.status).toBe("Vendido");
  expect(d.warranties.at(-1)?.serial).toBe("TEST-1");
  compensate(d, id, "Prueba");
  expect(metrics(d).stats["Beneficio bruto"]).toBe(before["Beneficio bruto"]);
  expect(() => compensate(d, id, "Prueba")).toThrow();
});
test("despacho y recepción serializada exactamente una vez", () => {
  const d = seed(),
    p = d.products[0],
    [from, to] = d.warehouses,
    n = p.stock[to],
    old = qty(p);
  const r = d.serials.find(
    (x) => x.wh === from && x.sku === p.sku && x.status === "Disponible",
  )!;
  d.transfers.push({
    id: "T1",
    sku: p.sku,
    from,
    to,
    n: 1,
    status: "Borrador",
    series: r.code,
    log: [],
  });
  for (const next of ["Solicitada", "Aprobada", "En tránsito"])
    transfer(d, 0, next, "Empleado");
  expect(p.stock[to]).toBe(n);
  expect(qty(p)).toBe(old - 1);
  transfer(d, 0, "Recibida", "Empleado");
  expect(p.stock[to]).toBe(n + 1);
  expect(qty(p)).toBe(old);
  expect(r.wh).toBe(to);
  expect(() => transfer(d, 0, "Recibida", "Empleado")).toThrow();
});
test("amortización y abono parcial", () => {
  const rows = plan(33000, 3000, 12, 12, "Mensual", 500),
    l = { rows, payments: [] };
  expect(rows.at(-1)?.Saldo).toBe(0);
  expect(rows[0].Interés).toBe(300);
  payLoan(l, 100);
  expect(rows[0].Pagado).toBe(100);
  expect(() => payLoan(l, 50000)).toThrow();
});
test("historial por ubicación y pruebas cronológicas", () => {
  const d = seed();
  expect(d.products.length).toBeGreaterThanOrEqual(100);
  expect(
    new Set(d.docs.filter((r) => r.type === "Venta").map((r) => r.date)).size,
  ).toBeGreaterThanOrEqual(180);
  for (const w of d.warehouses)
    expect(d.docs.some((x) => x.wh === w && x.type === "Venta")).toBe(true);
  expect(
    d.products
      .slice(0, 12)
      .some((p) => forecast(d, p, 7, d.warehouses[0]).MAE !== null),
  ).toBe(true);
});
