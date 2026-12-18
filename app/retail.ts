import {
  State,
  Row,
  check,
  move,
  available,
  controlled,
  day,
  round,
  sum,
  metrics,
  fmt,
  norm,
  qty,
} from "./core";
export const stages = [
  "Borrador",
  "Solicitada",
  "Aprobada",
  "En tránsito",
  "Recibida",
];
export function transfer(s: State, i: number, next: string, user: string) {
  const t = s.transfers[i],
    p = s.products.find((p) => p.sku === t.sku);
  check(
    p && t.from !== t.to && t.n > 0 && Number.isInteger(t.n),
    "Verifica las ubicaciones y unidades",
  );
  const from = stages.indexOf(t.status);
  check(
    from >= 0 &&
      from < 4 &&
      ((next === "Cancelada" && from < 3) || stages[from + 1] === next),
    "Transición inválida",
  );
  if (next === "En tránsito") {
    check(t.n <= available(s, p, t.from), "Stock de origen insuficiente");
    const codes = new Set<string>(
      (t.series || "")
        .toUpperCase()
        .split(/[,;\n]/)
        .map((a: string) => a.trim())
        .filter(Boolean),
    );
    if (controlled(p)) {
      check(codes.size === t.n, "Se necesita una serie por unidad");
      for (const code of codes) {
        const r = s.serials.find(
          (x) =>
            x.code === code &&
            x.sku === p.sku &&
            x.wh === t.from &&
            x.status === "Disponible",
        );
        check(r, "Serie no disponible en origen: " + code);
        r.status = next;
        r.transfer = t.id;
      }
    }
    move(s, t.sku, t.from, -t.n, "Despacho", t.id, day(), user, t.to);
  }
  if (next === "Recibida") {
    const rows = s.serials.filter(
      (r) => r.transfer === t.id && r.status === "En tránsito",
    );
    check(
      !controlled(p) || rows.length === t.n,
      "Series en tránsito inconsistentes",
    );
    for (const r of rows) {
      r.wh = t.to;
      r.status = "Disponible";
    }
    move(s, t.sku, t.to, t.n, "Recepción", t.id, day(), user, t.from);
  }
  t.status = next;
  t.log.push({ next, user, date: new Date().toISOString() });
}
export function plan(
  price: number,
  down: number,
  rate: number,
  n: number,
  frequency: string,
  charges: number,
) {
  check(
    price > 0 &&
      down >= 0 &&
      down < price &&
      rate >= 0 &&
      rate <= 100 &&
      Number.isInteger(n) &&
      n > 0 &&
      n <= 360 &&
      charges >= 0,
    "Revisa precio, inicial, tasa (0–100 %) y plazo (1–360)",
  );
  let balance = round(price - down);
  const r =
      rate /
      100 /
      (frequency === "Mensual" ? 12 : frequency === "Quincenal" ? 24 : 52),
    due = round(r ? (balance * r) / (1 - (1 + r) ** -n) : balance / n);
  return Array.from({ length: n }, (_, i) => {
    const Interés = round(balance * r),
      Capital =
        i === n - 1
          ? balance
          : Math.max(0, Math.min(balance, round(due - Interés))),
      Cargos = i === 0 ? round(charges) : 0;
    balance = round(balance - Capital);
    return {
      N: i + 1,
      Capital,
      Interés,
      Cargos,
      Cuota: round(Capital + Interés + Cargos),
      Saldo: balance,
      Pagado: 0,
    };
  });
}
export function payLoan(l: Row, amount: number) {
  check(
    amount > 0 && amount <= sum<Row>(l.rows, (r) => r.Cuota - r.Pagado),
    "Importe fuera del saldo",
  );
  l.payments.push({ amount, date: day() });
  for (const r of l.rows) {
    const pay = Math.min(round(r.Cuota - r.Pagado), amount);
    r.Pagado = round(r.Pagado + pay);
    amount = round(amount - pay);
  }
}
export function compensate(s: State, id: string, user: string) {
  const r = s.docs.find((a) => a.id === id);
  check(
    r &&
      r.type === "Venta" &&
      !r.balance &&
      !s.docs.some((x) => x.reversal === id),
    "Selecciona una venta pagada sin devolución previa",
  );
  const ref = "DEV-" + r.number;
  for (const l of r.items) {
    const p = s.products.find((p) => p.sku === l.sku)!;
    if (l.serial) {
      const sn = s.serials.find(
        (a) =>
          a.code === l.serial && a.sale === r.number && a.status === "Vendido",
      );
      check(sn, "La serie no está en poder del cliente");
      sn.status = "Disponible";
    }
    p.cost = (p.cost * qty(p) + l.cost * l.n) / (qty(p) + l.n);
    move(s, l.sku, r.wh, l.n, "Devolución", ref, day(), user, r.number);
  }
  s.warranties
    .filter((a) => a.number === r.number)
    .forEach((a) => (a.status = "Anulada"));
  s.docs.push({
    ...r,
    number: ref,
    id: ref,
    type: "Devolución",
    date: day(),
    reversal: id,
  });
  s.payments.push({ date: day(), ref, amount: -r.total, method: "Devolución" });
}
export function retailAnswer(d: State, q: string) {
  const text = norm(q),
    stores = d.warehouses;
  const search = (re: RegExp) =>
    d.products.filter((p) => re.test(norm(p.name + " " + p.extra.Marca)));
  if (/televisor|samsung|nevera|lg\b/.test(text)) {
    const rows = /nevera|lg\b/.test(text)
      ? search(/nevera lg/)
      : search(/tv samsung/);
    return stores
      .map(
        (w) => w + ": " + sum(rows, (p) => available(d, p, w)) + " disponibles",
      )
      .join(" · ");
  }
  if (text.includes("mueble"))
    return (
      "Muebles al costo: " +
      fmt(
        sum(
          d.products.filter((p) => p.category === "Muebles"),
          (p) => qty(p) * p.cost,
        ),
      )
    );
  if (text.includes("garant"))
    return (
      "Vencen en 30 días: " +
      d.warranties.filter(
        (r) => r.until >= day() && r.until <= day(30) && r.status !== "Anulada",
      ).length
    );
  if (text.includes("90")) {
    const list = d.products.filter(
      (p) =>
        qty(p) &&
        !d.moves.some(
          (m) => m.sku === p.sku && m.type === "Venta" && m.date >= day(-90),
        ),
    );
    return (
      list.length +
      " referencias sin venta en 90 días: " +
      list.map((p) => p.sku).join(", ")
    );
  }
  if (text.includes("cobrar"))
    return "Pendiente de cobro: " + fmt(metrics(d).stats["Por cobrar"]);
  if (/rentab|sucursal/.test(text))
    return stores
      .map((w) => ({
        w,
        v: metrics(d, day().slice(0, 7) + "-01", day(), w).stats[
          "Beneficio bruto"
        ],
      }))
      .sort((a, b) => b.v - a.v)
      .map((r) => r.w + " " + fmt(r.v))
      .join(" · ");
  if (/proveedor|distribuidor/.test(text)) {
    const sku =
      d.products.find((p) => text.includes(norm(p.sku)))?.sku ||
      d.products[0]?.sku;
    return (
      "Costo unitario histórico para " +
      sku +
      ": " +
      d.docs
        .filter((r) => r.type === "Compra")
        .flatMap((r) =>
          r.items
            .filter((a: Row) => a.sku === sku)
            .map((a: Row) => ({ name: r.party, v: a.cost })),
        )
        .sort((a, b) => a.v - b.v)
        .slice(0, 4)
        .map((a) => a.name + " " + fmt(a.v))
        .join(" · ")
    );
  }
  if (/transfer|agot|navidad|reponer/.test(text)) {
    const rows = d.products.flatMap((p) => {
      const stock = stores
          .map((w) => ({ w, n: available(d, p, w) }))
          .sort((a, b) => a.n - b.n),
        low = stock[0],
        high = stock.at(-1)!;
      if (low.n >= p.min) return [];
      const n = Math.min(p.min - low.n, Math.max(0, high.n - p.min));
      return [
        p.sku +
          " · " +
          low.w +
          " tiene " +
          low.n +
          " · " +
          (n
            ? "transferir " + n + " desde " + high.w
            : "evaluar compra de " + (p.min - low.n)),
      ];
    });
    return (
      "Cobertura según mínimos actuales. " +
      (rows.slice(0, 4).join(" / ") || "Sin faltantes.")
    );
  }
  return "";
}
