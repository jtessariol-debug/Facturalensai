import Decimal from "decimal.js";
import { z } from "zod";
export const round = (n: number) =>
  new Decimal(n).toDecimalPlaces(2).toNumber();
export const sum = <T>(rows: T[], fn: (x: T) => number) =>
  round(rows.reduce((a, r) => a + fn(r), 0));
export const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("sv-SE");
};
export const fmt = (v: number) =>
  "RD$ " + v.toLocaleString("en-US", { maximumFractionDigits: 2 });
export const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export type Row = Record<string, any>;
export type Product = {
  sku: string;
  name: string;
  barcode: string;
  category: string;
  price: number;
  cost: number;
  last: number;
  min: number;
  max: number;
  active: boolean;
  stock: Record<string, number>;
  extra: Record<string, string>;
};
export const qty = (p: Product) =>
  Object.values(p.stock).reduce((s, v) => s + v, 0);
export function item(sku = "", name = "", price = 0): Product {
  return {
    sku,
    name,
    price,
    barcode: "",
    category: "General",
    cost: 0,
    last: 0,
    min: 5,
    max: 100,
    active: true,
    stock: {},
    extra: { Creación: day() },
  };
}
export const line = () => ({
  sku: "",
  barcode: "",
  name: "",
  unit: "",
  count: "",
  price: "",
  discount: "",
  link: "",
  sale: "",
  lot: "",
  expiry: "",
  semantic: "",
  brand: "",
  model: "",
  serials: "",
  track: false,
});
export const blank = () => ({
  id: crypto.randomUUID() as string,
  supplier: "",
  rnc: "",
  ncf: "",
  number: "",
  date: "",
  due: "",
  currency: "RD$",
  terms: "",
  subtotal: "",
  itbis: "",
  other: "",
  total: "",
  credit: false,
  recover: true,
  hash: "",
  file: "",
  order: "",
  lines: [line()],
});
export type Invoice = ReturnType<typeof blank>;
export type State = {
  serials: Row[];
  transfers: Row[];
  quotes: Row[];
  warranties: Row[];
  services: Row[];
  deliveries: Row[];
  loans: Row[];
  prices: Row[];
  rev: number;
  name: string;
  products: Product[];
  warehouses: string[];
  categories: string[];
  aliases: Record<string, string>;
  docs: Row[];
  moves: Row[];
  payments: Row[];
  expenses: Row[];
  contacts: Row[];
  audit: Row[];
  orders: Row[];
  pilot: Row[];
  survey: Row[];
  chat: Row[];
  drafts: Invoice[];
};
export const empty = (name: string): State => ({
  rev: 0,
  name,
  products: [],
  warehouses: ["Principal"],
  categories: ["General"],
  aliases: {},
  docs: [],
  moves: [],
  payments: [],
  expenses: [],
  contacts: [],
  audit: [],
  orders: [],
  pilot: [],
  survey: [],
  chat: [],
  drafts: [],
  serials: [],
  transfers: [],
  quotes: [],
  warranties: [],
  services: [],
  deliveries: [],
  loans: [],
  prices: [],
});
export function check(ok: unknown, msg: string): asserts ok {
  if (!ok) throw Error(msg);
}
type InvoiceLine = ReturnType<typeof line>;

export function exactSku(d: State, sku: string) {
  const key = sku.trim().toUpperCase();
  if (!key) return "";
  const matches = d.products.filter((p) => p.sku.trim().toUpperCase() === key);
  return matches.length === 1 ? matches[0].sku : "";
}

export function linkInvoice(
  d: State,
  f: Invoice,
  includeBarcode = false,
): Invoice {
  return {
    ...f,
    lines: f.lines.map((l) => {
      if (l.link === "NEW" || d.products.some((p) => p.sku === l.link))
        return l;
      const codes =
        includeBarcode && l.barcode.trim()
          ? d.products.filter((p) => p.barcode === l.barcode.trim())
          : [];
      return {
        ...l,
        link: exactSku(d, l.sku) || (codes.length === 1 ? codes[0].sku : ""),
      };
    }),
  };
}

export function linkIssue(d: State, f: Invoice, l: InvoiceLine) {
  if (l.link !== "NEW")
    return d.products.some((p) => p.sku === l.link)
      ? ""
      : "Pendiente de vinculación";
  const sku = norm(l.sku),
    code = l.barcode.trim();
  if (!sku || l.sku.trim().toUpperCase() === "NEW")
    return "Indica un SKU válido";
  if (
    d.products.some((p) => norm(p.sku) === sku || (code && p.barcode === code))
  )
    return "El SKU o código ya existe. Vincula el producto del inventario.";
  if (
    f.lines.some(
      (r) =>
        r !== l &&
        r.link === "NEW" &&
        (norm(r.sku) === sku || (code && r.barcode.trim() === code)),
    )
  )
    return "Producto nuevo repetido. Unifica las cantidades en una línea.";
  if (!l.sale.trim() || !valid.safeParse(+l.sale).success)
    return "Indica el precio de venta";
  return "";
}

export function match(d: State, l: ReturnType<typeof line>, supplier: string) {
  const exact =
    d.products.find((p) => l.sku && norm(p.sku) === norm(l.sku)) ||
    d.products.find((p) => l.barcode && p.barcode === l.barcode) ||
    d.products.find(
      (p) =>
        norm(p.name) === norm(l.name) ||
        p.sku === d.aliases[norm(supplier) + "|" + norm(l.name)],
    );
  if (exact) return exact.sku;
  const tokens = (s: string) =>
    new Set(
      norm(s)
        .replace(/\bpant\b/g, "pantalon")
        .split(" ")
        .filter((x) => x.length > 1),
    );
  const a = tokens(l.name);
  return (
    d.products
      .map((p) => {
        const b = tokens(p.name);
        return {
          sku: p.sku,
          score:
            [...a].filter((t) => b.has(t)).length / Math.max(a.size, b.size, 1),
        };
      })
      .sort((a, b) => b.score - a.score)
      .find((x) => x.score >= 0.55)?.sku || ""
  );
}
export function math(f: Invoice) {
  const subtotal = sum(f.lines, (l) =>
    round(+l.price * +l.count - Number(l.discount)),
  );
  return {
    subtotal,
    total: round(subtotal + Number(f.itbis) + Number(f.other)),
  };
}
const valid = z.number().finite().min(0).max(1e10);
export function move(
  d: State,
  sku: string,
  wh: string,
  delta: number,
  type: string,
  ref: string,
  date: string,
  user: string,
  notes = "",
) {
  const p = d.products.find((x) => x.sku === sku);
  check(
    p &&
      d.warehouses.includes(wh) &&
      Number.isSafeInteger(delta) &&
      delta !== 0,
    "Producto, almacén o cantidad inválida",
  );
  const before = p.stock[wh] || 0,
    after = before + delta;
  check(after >= 0, "Existencias insuficientes de " + p.name);
  p.stock[wh] = after;
  d.moves.push({ sku, wh, delta, type, ref, date, user, notes, before, after });
}
export function duplicate(d: State, f: Invoice) {
  return d.docs.some(
    (r) =>
      r.type === "Compra" &&
      (r.id === f.id ||
        (f.hash && f.hash === r.hash) ||
        ((norm(r.party) === norm(f.supplier) || (f.rnc && r.rnc === f.rnc)) &&
          ((norm(f.number) && norm(r.number) === norm(f.number)) ||
            (f.ncf && r.ncf === f.ncf)))),
  );
}
export function purchase(d: State, f: Invoice, wh: string, user: string) {
  check(!duplicate(d, f), "Factura duplicada. No se realizó ningún cambio.");
  check(
    norm(f.supplier) &&
      norm(f.number) &&
      z.iso.date().safeParse(f.date).success &&
      f.date <= day() &&
      ["RD$", "DOP"].includes(f.currency) &&
      f.lines.length,
    "Revisa proveedor, número, fecha y moneda dominicana",
  );
  const m = math(f);
  check(
    f.total &&
      f.subtotal &&
      m.total === +f.total &&
      m.subtotal === +f.subtotal &&
      [m.subtotal, m.total, +f.itbis, +f.other].every(
        (x) => valid.safeParse(x).success,
      ),
    "Verifica subtotal, impuestos y total",
  );
  f.lines.forEach((l, i) => {
    const issue = linkIssue(d, f, l);
    check(!issue, "Artículo " + (i + 1) + " · " + issue);
  });
  const items = f.lines.map((l) => {
    const n = +l.count,
      net = round(n * +l.price - Number(l.discount));
    check(
      l.price.trim() &&
        l.name.trim() &&
        Number.isSafeInteger(n) &&
        n > 0 &&
        [net, +l.price, +l.discount].every((v) => valid.safeParse(v).success),
      "Revisa descripción, cantidad entera, precio y descuento",
    );
    let p = d.products.find((x) => x.sku === l.link);
    if (l.link === "NEW") {
      p = item(l.sku.trim(), l.name, +l.sale);
      p.barcode = l.barcode.trim();
      p.extra.Serie = l.track ? "Sí" : "No";
      p.extra.Marca = l.brand;
      p.extra.Modelo = l.model;
      d.products.push(p);
    }
    check(p, "Vincula cada línea o autoriza crear un producto");
    const units = qty(p),
      cost =
        (net / n) *
        (m.subtotal
          ? 1 + (+f.other + (f.recover ? 0 : +f.itbis)) / m.subtotal
          : 1),
      previous = p.last;
    p.cost = new Decimal(p.cost)
      .times(units)
      .plus(new Decimal(cost).times(n))
      .div(units + n)
      .toNumber();
    p.last = cost;
    if (controlled(p)) {
      const codes = (l.serials || "")
        .split(/[,;\n]+/)
        .map((v) => v.trim())
        .filter(Boolean);
      check(
        n <= 500 && codes.length <= n,
        "Verifica las series (máximo 500 por línea)",
      );
      for (let i = 0; i < n; i++) {
        const r: Row = {
          sku: p.sku,
          wh,
          ref: f.number,
          supplier: f.supplier,
          date: f.date,
          status: "Pendiente",
          code: "",
        };
        if (codes[i]) registerSerial(d, r, codes[i]);
        d.serials.push(r);
      }
    }
    p.extra.Proveedor = f.supplier;
    d.aliases[norm(f.supplier) + "|" + norm(l.name)] = p.sku;
    move(
      d,
      p.sku,
      wh,
      n,
      "Compra",
      f.number,
      f.date,
      user,
      l.lot + " " + l.expiry,
    );
    return { sku: p.sku, n, net, cost, previous, expiry: l.expiry };
  });
  if (f.order) {
    const o = d.orders.find((o) => o.id === f.order);
    check(
      o &&
        items.length === 1 &&
        items[0].sku === o.sku &&
        items[0].n <= o.pending &&
        o.party === f.supplier,
      "Recepción incompatible con la orden",
    );
    o.pending -= items[0].n;
  }
  if (
    !d.contacts.some(
      (c) => c.kind === "Proveedor" && norm(c.name) === norm(f.supplier),
    )
  )
    d.contacts.push({ kind: "Proveedor", name: f.supplier, rnc: f.rnc });
  d.docs.push({
    ...f,
    ...m,
    party: f.supplier,
    type: "Compra",
    wh,
    items,
    balance: f.credit ? m.total : 0,
  });
  if (!f.credit)
    d.payments.push({
      ref: f.id,
      date: f.date,
      amount: -m.total,
      method: f.terms || "Contado",
    });
  d.drafts = d.drafts.filter((r) => r.id !== f.id);
}
export type Cart = {
  sku: string;
  n: number;
  discount: number;
  serial?: string;
  unitPrice?: number;
}[];
export function sell(
  d: State,
  cart: Cart,
  wh: string,
  party: string,
  method: string,
  paid: number,
  user: string,
  date = day(),
  due = "",
  id: string = crypto.randomUUID(),
) {
  check(
    cart.length && !d.docs.some((a) => a.id === id),
    "Venta vacía o repetida",
  );
  const number = "V-" + String(d.docs.length + 1).padStart(5, "0");
  const items = cart.map((l) => {
    const p = d.products.find((x) => x.sku === l.sku);
    check(
      p?.active && l.n > 0 && valid.safeParse(l.discount).success,
      "Producto o cantidad inválida",
    );
    check(l.n <= available(d, p, wh), "Existencias disponibles insuficientes");
    const warranty = Number(p.extra.Garantía || 0);
    check(
      Number.isInteger(warranty) && warranty >= 0 && warranty <= 240,
      "Revisa la garantía",
    );
    const until = expiry(date, warranty);
    if (controlled(p)) {
      const sn = d.serials.find(
        (a) =>
          a.code === l.serial &&
          a.sku === p.sku &&
          a.wh === wh &&
          a.status === "Disponible",
      );
      check(sn && l.n === 1, "Selecciona una serie disponible por unidad");
      Object.assign(sn, {
        status: "Vendido",
        customer: party || "Consumidor final",
        sale: number,
        sold: date,
        until,
      });
    }
    if (warranty)
      d.warranties.push({
        customer: party || "Consumidor final",
        sku: p.sku,
        serial: l.serial || "",
        date,
        months: warranty,
        until,
        number,
        wh,
        status: "Activa",
        terms:
          "Cobertura interna simulada sujeta a revisión. Sin respaldo del fabricante.",
      });
    const net = round(l.n * (l.unitPrice ?? p.price) - l.discount);
    check(net >= 0, "Descuento excesivo");
    move(d, p.sku, wh, -l.n, "Venta", number, date, user);
    return { ...l, net, cost: p.cost };
  });
  const total = sum(items, (l) => l.net),
    cost = sum(items, (l) => l.cost * l.n);
  paid = method === "Crédito" ? 0 : method === "Mixto" ? round(paid) : total;
  check(
    paid >= 0 && paid <= total && (party.trim() || paid === total),
    "Verifica el abono y el cliente a crédito",
  );
  d.docs.push({
    id,
    number,
    items,
    total,
    cost,
    date,
    due,
    wh,
    party: party || "Consumidor final",
    type: "Venta",
    balance: round(total - paid),
    method,
    seller: user,
  });
  if (paid) d.payments.push({ ref: id, date, amount: paid, method });
}
export function transaction(
  d: State,
  user: string,
  action: string,
  fn: (s: State) => void,
) {
  const next = structuredClone(d);
  fn(next);
  next.rev++;
  next.audit.push({
    user,
    action,
    date: new Date().toISOString(),
    rev: next.rev,
  });
  return next;
}
export const branches = [
  "Sucursal Santo Domingo",
  "Sucursal Santiago",
  "Sucursal La Romana",
  "Almacén central de distribución",
];
export const managers = [
  "Laura Reyes",
  "Daniel Mora",
  "Paola Gil",
  "Kevin Solís",
];
export const inventoryTypes = [
  "Televisores y entretenimiento",
  "Electrodomésticos",
  "Climatización",
  "Muebles",
  "Tecnología",
  "Pequeños electrodomésticos",
];
const templates = [
  "Smart TV Samsung 55″|Nevera LG 22 pies|Lavadora Whirlpool 18 kg|Aire inverter 12,000 BTU|Microondas 1.1 pies|Smart TV LG OLED|Smart TV TCL QLED|Smart TV Sony|Barra de sonido|Sistema de audio",
  "Congelador|Secadora|Estufa|Horno|Lavavajillas|Dispensador de agua",
  "Aire convencional|Ventilador|Deshumidificador",
  "Sofá|Juego de sala|Comedor|Mesa|Silla|Cama|Colchón|Gavetero|Armario|Escritorio",
  "Laptop|Computadora|Monitor|Tablet|Impresora|Accesorios USB",
  "Licuadora|Freidora de aire|Cafetera|Batidora|Tostadora|Aspiradora|Plancha",
];
const bases = [
  24000, 48000, 21000, 19500, 6500, 41000, 22000, 29000, 6900, 8900, 18000,
  29000, 23000, 11000, 28000, 7300, 15000, 2500, 9000, 26000, 56000, 33000,
  8900, 3800, 17000, 11500, 9800, 28000, 8400, 31000, 36000, 9000, 13000, 11900,
  1200, 2300, 4300, 2900, 3800, 1500, 6300, 1800,
];
function catalog(i: number) {
  const j = i % bases.length,
    k = Math.floor(i / bases.length),
    desc = templates.join("|").split("|")[j],
    group =
      [0, 1, 1, 2, 1][j] ??
      (j < 10 ? 0 : j < 16 ? 1 : j < 19 ? 2 : j < 29 ? 3 : j < 35 ? 4 : 5);
  const model = "NH" + (100 + i),
    brand =
      ["Samsung", "LG", "Whirlpool", "ClimaSol", "Brisa", "LG", "TCL", "Sony"][
        j
      ] || ["Arco", "Nival", "Aura"][k],
    name = desc + " · " + model;
  const cost = Math.round(bases[j] * (1 + k * 0.12)),
    p = item(
      "NH-" + String(i + 1).padStart(3, "0"),
      name,
      Math.round((cost * 1.38) / 100) * 100 - 10,
    );
  p.category = inventoryTypes[group];
  p.barcode = "740000" + String(i + 1).padStart(6, "0");
  p.min = 3;
  p.max = 50;
  p.extra = {
    Marca: brand,
    Modelo: model,
    Subcategoría: desc,
    Descripción: name + " · Línea " + ["Esencial", "Plus", "Pro"][k],
    Especificaciones: desc,
    Color: ["Grafito", "Marfil", "Plata"][k],
    Dimensiones:
      [
        "123 × 72 × 7",
        "90 × 175 × 76",
        "65 × 108 × 70",
        "82 × 28 × 21",
        "52 × 32 × 42",
      ][j] || "",
    Peso: ["15 kg", "95 kg", "61 kg", "12 kg", "14 kg"][j] || "",
    Voltaje: group === 3 ? "" : group === 2 && j !== 17 ? "220 V" : "110 V",
    Capacidad: ["55″", "22 pies³", "18 kg", "12,000 BTU", "1.1 pies³"][j] || "",
    Consumo: ["120 W", "1.2 kWh/día", "550 W", "1150 W", "1200 W"][j] || "",
    Promoción: String(p.price - 100),
    Garantía: group === 3 ? "6" : "12",
    Ubicación: "Pasillo " + (group + 1) + " · " + (i + 1),
    Instalación: [3, 12, 14, 16].includes(j) ? "Sí" : "No",
    Entrega: [1, 2, 3].includes(group) ? "Sí" : "No",
    Serie: group !== 3 && group !== 5 && j !== 34 ? "Sí" : "No",
    Imagen: "/catalogo/" + j + ".svg",
    Creación: day(-366),
  };
  return { p, cost };
}
export const sample = (): Invoice => ({
  ...blank(),
  supplier: "Distribuidora ElectroCaribe",
  number: "FAC-DEMO-2026-001",
  date: day(),
  due: day(30),
  subtotal: "921000",
  itbis: "165780",
  other: "0",
  total: "1086780",
  credit: true,
  terms: "Crédito 30 días",
  lines: [10, 5, 8, 12, 6].map((n, i) => {
    const { p, cost } = catalog(i);
    return {
      ...line(),
      sku: p.sku,
      name: p.name,
      brand: p.extra.Marca,
      model: p.extra.Modelo,
      count: String(n),
      price: String(cost),
      unit: "ud",
      serials: Array.from(
        { length: n },
        (_, j) => "FAC001-" + p.sku + "-" + (j + 1),
      ).join(", "),
    };
  }),
});
export const controlled = (p: Product) => p.extra.Serie === "Sí";
export function available(d: State, p: Product, wh: string) {
  const physical = p.stock[wh] || 0;
  const active = controlled(p)
    ? Math.min(
        physical,
        d.serials.filter(
          (s) => s.sku === p.sku && s.wh === wh && s.status === "Disponible",
        ).length,
      )
    : physical;
  return Math.max(
    0,
    active -
      sum(
        d.quotes.filter(
          (q) => q.status === "Reservada" && q.wh === wh && q.sku === p.sku,
        ),
        (q) => q.n,
      ),
  );
}
export function registerSerial(s: State, r: Row, code: string) {
  const value = code.trim().toUpperCase();
  check(
    value && !s.serials.some((a) => a !== r && a.code === value),
    "Serie vacía o duplicada: " + value,
  );
  r.code = value;
  r.status = "Disponible";
}
export function expiry(date: string, months: number) {
  const t = new Date(date + "T12:00:00Z"),
    n = t.getUTCDate();
  t.setUTCDate(1);
  t.setUTCMonth(t.getUTCMonth() + months);
  t.setUTCDate(
    Math.min(
      n,
      new Date(
        Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0),
      ).getUTCDate(),
    ),
  );
  return t.toISOString().slice(0, 10);
}
export function seed() {
  const d = empty("NovaHogar");
  d.warehouses = [...branches];
  d.categories = ["General", ...inventoryTypes];
  const suppliers = [
    "Distribuidora ElectroCaribe",
    "Confort del Cibao",
    "TecnoIsla",
    "Distribuciones Este",
    "Central del Hogar",
  ];
  const clients = ["Andrea Luna", "José Pérez", "Sofía Rosario", "Mateo Vega"];
  d.contacts = clients.map((name) => ({ name, kind: "Cliente" }));
  const catalogRows = Array.from({ length: 126 }, (_, i) => catalog(i));
  d.products = catalogRows.map((r) => r.p);
  d.prices = d.products.map((p) => ({
    sku: p.sku,
    date: day(-366),
    price: p.price,
  }));
  branches.forEach((wh, w) => {
    suppliers.forEach((supplier, a) => {
      const lines = catalogRows.flatMap(({ p, cost }, i) => {
        if (i % 5 !== a) return [];
        const n =
          i === 125
            ? 0
            : w === 3
              ? 12
              : i < 5
                ? 24
                : (i + w) % 13 === 0
                  ? 1
                  : 7 + ((i + w) % 4);
        if (!n) return [];
        return [
          {
            ...line(),
            sku: p.sku,
            link: p.sku,
            name: p.name,
            count: String(n),
            price: String(cost + w * 50),
            serials: controlled(p)
              ? Array.from(
                  { length: n },
                  (_, j) => "SN" + w + "-" + i + "-" + j,
                ).join(",")
              : "",
          },
        ];
      });
      const f = {
        ...blank(),
        id: "ini" + w + a,
        date: day(-366),
        supplier,
        number: "INI-" + w + "-" + a,
        lines,
        credit: w === 3 && a === 0,
      };
      f.total = f.subtotal = String(math(f).total);
      purchase(d, f, wh, managers[w]);
    });
  });
  for (let t = 0; t < 365; t++) {
    const date = day(t - 364),
      month = +date.slice(5, 7),
      dom = +date.slice(8),
      promo =
        (month === 11 && dom >= 22) ||
        (month === 12 && dom <= 24) ||
        (month === 5 && dom >= 20);
    const focus =
      month === 5
        ? 1
        : month === 8 || month === 9
          ? 4
          : month >= 6 && month <= 7
            ? 2
            : 0;
    for (let k = 0; k < (promo ? 7 : 3 + (t % 2)); k++) {
      const w = (t * 3 + k) % 4,
        wh = branches[w],
        pool =
          k === 0
            ? d.products.filter(
                (p) =>
                  p.category === inventoryTypes[focus] && +p.sku.slice(3) < 118,
              )
            : d.products.slice(0, 117);
      const p = pool[(t * 17 + k * 31 + Math.floor(t / 4)) % pool.length];
      if (!(p.stock[wh] > 0)) continue;
      const serial = d.serials.find(
        (r) => r.sku === p.sku && r.wh === wh && r.status === "Disponible",
      );
      sell(
        d,
        [{ sku: p.sku, n: 1, discount: promo ? 100 : 0, serial: serial?.code }],
        wh,
        clients[(t + k) % 4],
        t % 47 === 1 ? "Crédito" : "Efectivo",
        0,
        managers[w],
        date,
        day(t - 334),
        "s" + t + "-" + k,
      );
    }
    if (t % 7 === 0) {
      const amount = 15000 + t * 15;
      d.expenses.push({ date, category: "Transporte", amount });
      d.payments.push({ date, amount: -amount, method: "Gasto" });
    }
  }
  return d;
}

export function metrics(d: State, from = "", to = day(), wh = "", cat = "") {
  const products = d.products.filter((p) => !cat || p.category === cat),
    range = (a: Row) => a.date >= from && a.date <= to;
  const docs = d.docs
    .filter((r) => range(r) && (!wh || r.wh === wh))
    .flatMap((r) => {
      if (!cat) return [r];
      const items = r.items.filter((l: Row) =>
        products.some((p) => p.sku === l.sku),
      );
      return items.length
        ? [
            {
              ...r,
              items,
              total: sum<Row>(items, (l) => l.net),
              cost: sum<Row>(items, (l) => l.cost * l.n),
            },
          ]
        : [];
    });
  const sales = docs
      .filter((a) => ["Venta", "Devolución"].includes(a.type))
      .map((a): Row =>
        a.type === "Venta"
          ? a
          : {
              ...a,
              total: -a.total,
              cost: -a.cost,
              items: a.items.map((l: Row) => ({ ...l, n: -l.n, net: -l.net })),
            },
      ),
    buys = docs.filter((a) => a.type === "Compra"),
    income = sum(sales, (a) => a.total),
    cost = sum(sales, (a) => a.cost),
    expenses = sum(d.expenses.filter(range), (a) => a.amount);
  const stock = (p: Product) => (wh ? p.stock[wh] || 0 : qty(p));
  return {
    docs,
    products,
    sales,
    buys,
    stock,
    stats: {
      Ventas: income,
      Compras: sum(buys, (a) => a.total),
      Gastos: expenses,
      "Costo vendido": cost,
      "Beneficio bruto": round(income - cost),
      "Resultado operativo": round(income - cost - expenses),
      Inventario: sum(
        products,
        (p) =>
          (stock(p) +
            (wh
              ? 0
              : sum(
                  (d.transfers || []).filter(
                    (t) => t.sku === p.sku && t.status === "En tránsito",
                  ),
                  (t) => t.n,
                ))) *
          p.cost,
      ),
      "Por cobrar": sum(
        d.docs.filter((r) => r.type === "Venta"),
        (a) => a.balance,
      ),
      "Por pagar": sum(
        d.docs.filter((r) => r.type === "Compra"),
        (a) => a.balance,
      ),
      "Flujo neto": sum(d.payments.filter(range), (a) => a.amount),
    },
  };
}
