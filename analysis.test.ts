import { expect, test } from "vitest";
import { forecast } from "./app/analysis";
import {
  match,
  seed,
  empty,
  item,
  line,
  transaction,
  move,
  day,
  qty,
  sample,
  duplicate,
  purchase,
} from "./app/core";
test("no se inventan métricas con datos insuficientes", () => {
  const d = empty("Test"),
    p = item("1", "Referencia");
  expect(forecast(d, p).MAE).toBeNull();
  const sample = seed();
  expect(forecast(sample, sample.products[0]).MAE).not.toBeNull();
});
test("sugerencia textual y prioridad del código", () => {
  const d = empty("A");
  d.products.push(
    item("1", "Pantalón Wide Leg Negro - Talla XL"),
    item("2", "Otro"),
  );
  const l = { ...line(), name: "PANT DAMA WIDE LEG NEGRO XL" };
  expect(match(d, l, "")).toBe("1");
  expect(match(d, { ...l, sku: "2" }, "")).toBe("2");
});
test("transferencia conserva el stock total", () => {
  const d = seed(),
    p = d.products[0],
    x = transaction(d, "demo", "Traslado", (s) => {
      move(
        s,
        p.sku,
        "Sucursal Santo Domingo",
        -1,
        "Transferencia",
        "T1",
        day(),
        "demo",
      );
      move(
        s,
        p.sku,
        "Sucursal Santiago",
        1,
        "Transferencia",
        "T1",
        day(),
        "demo",
      );
    });
  expect(qty(x.products[0])).toBe(qty(p));
  expect(x.products[0].stock["Sucursal Santiago"]).toBe(
    (p.stock["Sucursal Santiago"] || 0) + 1,
  );
});
test("hash y número de documento impiden duplicados con distinto id", () => {
  const d = seed(),
    f = sample();
  f.hash = "prueba";
  f.lines.forEach((l) => (l.link = l.sku));
  purchase(d, f, "Sucursal Santo Domingo", "demo");
  expect(duplicate(d, { ...sample(), number: "xxx", hash: "prueba" })).toBe(
    true,
  );
  expect(duplicate(d, sample())).toBe(true);
});
