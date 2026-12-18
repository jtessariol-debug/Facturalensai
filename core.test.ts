import { test, expect } from "vitest";
import {
  seed,
  linkInvoice,
  linkIssue,
  match,
  transaction,
  purchase,
  sell,
  qty,
  sample,
  math,
  metrics,
  day,
} from "./app/core";
test("factura, existencias, venta, rentabilidad e idempotencia", () => {
  const d = seed(),
    f = linkInvoice(d, sample());
  expect(math(f).total).toBe(1086780);
  const apply = (s: typeof d) =>
    transaction(s, "demo", "Compra", (a) =>
      purchase(a, f, "Sucursal Santo Domingo", "demo"),
    );
  const next = apply(d);
  expect(next.products.length).toBe(d.products.length);
  expect(next.moves.length - d.moves.length).toBe(5);
  for (const l of f.lines) {
    expect(l.link).toBe(l.sku);
    const stock = (s: typeof d) =>
      qty(s.products.find((p) => p.sku === l.sku)!);
    expect(stock(next) - stock(d)).toBe(+l.count);
    expect(
      next.moves.filter(
        (m) => m.ref === f.number && m.sku === l.sku && m.type === "Compra",
      ),
    ).toHaveLength(1);
  }
  expect(
    next.products.reduce((s, p, i) => s + qty(p) - qty(d.products[i]), 0),
  ).toBe(41);
  expect(() => apply(next)).toThrow(/duplicada/);
  const sold = transaction(next, "demo", "Venta", (a) =>
    sell(
      a,
      [{ sku: "NH-001", n: 1, serial: "FAC001-NH-001-1", discount: 50 }],
      "Sucursal Santo Domingo",
      "",
      "Efectivo",
      0,
      "demo",
    ),
  );
  expect(sold.docs.at(-1)?.cost).toBeCloseTo(
    Math.round(next.products[0].cost * 100) / 100,
  );
  expect(
    metrics(sold, day()).stats["Beneficio bruto"] -
      metrics(next, day()).stats["Beneficio bruto"],
  ).toBeCloseTo(next.products[0].price - 50 - next.products[0].cost, 1);
  expect(qty(sold.products[0])).toBe(qty(d.products[0]) + 9);
});
test("reversión ante error en segunda línea, stock y totales", () => {
  const d = seed(),
    f = sample();
  f.lines[0].link = f.lines[0].sku;
  const before = JSON.stringify(d);
  expect(() =>
    transaction(d, "x", "Compra", (s) =>
      purchase(s, f, "Sucursal Santo Domingo", "x"),
    ),
  ).toThrow();
  f.total = "1";
  expect(() => purchase(d, f, "Sucursal Santo Domingo", "x")).toThrow();
  expect(() =>
    transaction(d, "x", "Venta", (a) =>
      sell(
        a,
        [{ sku: "NH-001", n: 500, discount: 0 }],
        "Sucursal Santo Domingo",
        "",
        "Efectivo",
        0,
        "demo",
      ),
    ),
  ).toThrow();
  expect(JSON.stringify(d)).toBe(before);
});
test("promedio móvil y crédito", () => {
  const d = seed(),
    p = d.products[0],
    n = qty(p),
    f = sample();
  f.lines = f.lines.slice(0, 1);
  f.lines[0].link = p.sku;
  f.lines[0].price = "500";
  f.itbis = "0";
  f.subtotal = f.total = "5000";
  const prior = p.cost;
  f.credit = true;
  const previous = metrics(d).stats;
  purchase(d, f, "Sucursal Santo Domingo", "x");
  expect(p.cost).toBeCloseTo((n * prior + 5000) / (n + 10));
  expect(metrics(d).stats["Por pagar"]).toBe(previous["Por pagar"] + 5000);
  expect(metrics(d).stats["Beneficio bruto"]).toBe(previous["Beneficio bruto"]);
});

test("sugerencias, códigos únicos y alta desde la revisión", () => {
  const d = seed(),
    f = sample();
  const row = f.lines[0];
  row.sku = "";
  row.barcode = "TEST-CODE";
  d.products[0].barcode = row.barcode;
  expect(linkInvoice(d, f).lines[0].link).toBe("");
  expect(match(d, row, f.supplier)).toBe("NH-001");
  expect(linkInvoice(d, f, true).lines[0].link).toBe("NH-001");
  row.link = "NEW";
  row.sku = "TEST-100";
  row.name = "Lámpara de prueba";
  expect(linkIssue(d, f, row)).toMatch(/existe/);
  row.barcode = "";
  expect(linkIssue(d, f, row)).toMatch(/precio/);
  row.sale = "60000";
  const reviewed = linkInvoice(d, f, true);
  expect(reviewed.lines[0].link).toBe("NEW");
  const next = transaction(d, "demo", "Compra", (s) =>
    purchase(s, reviewed, s.warehouses[0], "demo"),
  );
  expect(next.products).toHaveLength(d.products.length + 1);
  expect(qty(next.products.find((p) => p.sku === row.sku)!)).toBe(+row.count);
  expect(() => purchase(next, reviewed, next.warehouses[0], "demo")).toThrow(
    /duplicada/,
  );
});
