import { qty, State, Product, Row, day, available, round, sum } from "./core";
export function forecast(d: State, p: Product, lead = 7, wh = "") {
  const places = wh ? [wh] : d.warehouses;
  const stock = sum(places, (w) => available(d, p, w));
  const sales = d.docs.filter(
      (r) => r.type === "Venta" && (!wh || r.wh === wh),
    ),
    units = new Map<string, number>(),
    promos = new Set<string>();
  for (const r of sales)
    for (const l of r.items || [])
      if (l.sku === p.sku) {
        units.set(r.date, (units.get(r.date) || 0) + l.n);
        if (l.discount) promos.add(r.date);
      }
  const delta = new Map<string, number>();
  for (const m of d.moves)
    if (m.sku === p.sku && places.includes(m.wh))
      delta.set(m.date, (delta.get(m.date) || 0) + m.delta);
  let physical = sum(places, (w) => p.stock[w] || 0);
  const timeline = Array.from({ length: 365 }, (_, i) => day(-i))
    .filter((t) => {
      const before = physical - (delta.get(t) || 0);
      physical = before;
      return before > 0 || units.has(t);
    })
    .reverse();
  const y = timeline.map((t) => units.get(t) || 0);
  const source = d.warehouses
    .filter((w) => wh && wh !== w)
    .map((w) => ({ w, n: available(d, p, w) - p.min }))
    .sort((a, b) => b.n - a.n)[0];
  const base = {
    SKU: p.sku,
    Producto: p.name,
    Sucursal: wh || "Consolidado",
    Stock: stock,
  };
  const order = (point: number, coverage: number | null) => {
    const need = Math.max(0, point - stock),
      transfer = Math.min(need, Math.max(0, source?.n || 0));
    return {
      Reposición: point,
      Comprar: need - transfer,
      Trasladar: transfer ? transfer + " desde " + source.w : "—",
      Pedido: need
        ? "Hoy"
        : coverage === null || coverage > 3650
          ? "—"
          : day(Math.max(0, Math.floor(coverage) - lead)),
    };
  };
  if (y.length < 28 || y.filter(Boolean).length < 5)
    return {
      ...base,
      Modelo: "Regla de mínimo",
      Diaria: null,
      Cobertura: null,
      Agotamiento: null,
      Seguridad: null,
      ...order(p.min, null),
      MAE: null,
      WAPE: null,
      Comparación: "Historial insuficiente",
    };
  const mean = (a: number[]) => a.reduce((s, n) => s + n, 0) / a.length;
  const split = Math.floor(y.length * 0.8),
    weights = Array(25).fill(0),
    errors: number[][] = [[], []];
  const features = (date: string, promo: boolean) => {
    const dt = new Date(date + "T12:00:00"),
      m = dt.getMonth() + 1,
      dd = dt.getDate();
    return [
      1,
      ...Array.from({ length: 7 }, (_, i) => Number(dt.getDay() === i)),
      ...Array.from({ length: 12 }, (_, i) => Number(i + 1 === m)),
      Number(promo),
      Number(
        (m === 11 && dd >= 22) ||
          (m === 12 && dd <= 24) ||
          (m === 5 && dd >= 20),
      ),
      Number(p.category === "Climatización" && m >= 6 && m <= 8),
      Number(p.category === "Tecnología" && [8, 9].includes(m)),
      Number(p.category === "Electrodomésticos" && m === 5),
    ];
  };
  const model = (x: number[]) =>
    Math.max(
      0,
      x.reduce((s, v, i) => s + v * weights[i], 0),
    );
  for (let i = 0; i < y.length; i++) {
    const x = features(timeline[i], promos.has(timeline[i - 1])),
      pred = model(x);
    if (i >= split) {
      errors[0].push(Math.abs(y[i] - mean(y.slice(i - 7, i))));
      errors[1].push(Math.abs(y[i] - pred));
    }
    x.forEach((v, k) => (weights[k] += 0.035 * v * (y[i] - pred)));
  }
  const scores = errors.map(mean),
    best = Number(scores[1] < scores[0]),
    mae = scores[best],
    actual = mean(y.slice(split));
  const daily = best
    ? model(features(day(1), promos.has(day())))
    : mean(y.slice(-7));
  const coverage = daily ? stock / daily : null,
    safety = Math.ceil(Math.sqrt(lead) * mae);
  return {
    ...base,
    Modelo: best ? "Regresión temporal" : "Media móvil",
    Diaria: round(daily),
    Cobertura: coverage === null ? null : round(coverage),
    Agotamiento:
      coverage === null || coverage > 3650 ? null : day(Math.ceil(coverage)),
    Seguridad: safety,
    ...order(Math.max(p.min, Math.ceil(lead * daily) + safety), coverage),
    MAE: round(mae),
    WAPE: actual ? round((100 * mae) / actual) + "%" : null,
    Comparación:
      "Media " + round(scores[0]) + " / Regresión " + round(scores[1]),
  };
}
export function warnings(d: State) {
  const list: Row[] = [];
  const warn = (
    ref: string,
    why: string,
    action: string,
    path: number,
    priority = "Media",
  ) =>
    list.push({
      Fecha: day(),
      Prioridad: priority,
      Referencia: ref,
      Evidencia: why,
      Recomendación: action,
      path,
    });
  for (const p of d.products.filter((p) => p.active)) {
    const n = qty(p);
    if (n <= p.min)
      warn(
        p.name,
        n ? "Stock bajo · " + n : "Agotado",
        "Revisar reposición",
        14,
        "Alta",
      );
    if (n > p.max) warn(p.name, "Sobre máximo · " + n, "Detener pedidos", 5);
    if (p.price && p.cost > p.price * 0.8)
      warn(p.name, "Margen menor al 20 %", "Verificar precio", 8);
    if (
      n &&
      !d.moves.some(
        (m) => m.type === "Venta" && m.sku === p.sku && m.date >= day(-30),
      )
    )
      warn(p.name, "Sin ventas en 30 días", "Evaluar promoción", 8);
  }
  for (const r of d.docs) {
    if (r.balance && (r.type === "Compra" || (r.due && r.due < day())))
      warn(
        r.number,
        "Saldo RD$ " + r.balance,
        "Verificar vencimiento",
        r.type === "Compra" ? 18 : 17,
      );
    if (r.type === "Compra")
      for (const l of r.items) {
        if (l.previous && l.cost > l.previous * 1.1)
          warn(
            r.number + " · " + l.sku,
            "Costo subió más del 10 %",
            "Comparar proveedores",
            16,
          );
        if (l.expiry && l.expiry <= day(30))
          warn(l.sku, "Caducidad " + l.expiry, "Revisar lote físico", 10);
      }
  }
  for (const m of d.moves.filter(
    (a) => Math.abs(a.delta) > 100 && a.date >= day(-30),
  ))
    warn(m.sku, "Movimiento de " + m.delta, "Revisar motivo", 10);
  return list;
}
