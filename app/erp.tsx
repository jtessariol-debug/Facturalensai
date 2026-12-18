"use client";
import { useEffect, useState as state } from "react";
import {
  LayoutDashboard,
  Bell,
  Sparkles,
  ShoppingCart,
  Receipt,
  ShoppingBag,
  ScanLine,
  Files,
  Package,
  Boxes,
  ArrowRightLeft,
  Tags,
  Warehouse,
  TriangleAlert,
  ChartSpline,
  Users,
  Truck,
  Wallet,
  CreditCard,
  Coins,
  Landmark,
  TrendingUp,
  FileChartColumn,
  Store,
  UserRound,
  Settings,
  History,
  GraduationCap,
  BrainCircuit,
  Target,
  ClipboardCheck,
  Presentation,
  Search,
  Sun,
  Moon,
  PanelLeft,
  ArrowUpRight,
  Plus,
  Trash2,
  Printer,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  SortingState,
} from "@tanstack/react-table";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";
import Papa from "papaparse";
import { Button } from "./button";
import { Scanner } from "./scanner";
import { load, save, cloud, view, ai, remote } from "./store";
import {
  State,
  Product,
  Cart,
  Row,
  Invoice,
  fmt,
  sum,
  qty,
  transaction,
  seed,
  day,
  metrics,
  purchase,
  sell,
  check,
  blank,
  item,
  move,
  norm,
  round,
} from "./core";
import { Form } from "./forms";
import { forecast, warnings } from "./analysis";
import { Academy } from "./academy";
export { Plot, Table, panel };
import { available, controlled, managers, branches } from "./core";
import { Retail, Matrix, Camera } from "./retail-ui";
import { retailAnswer, compensate } from "./retail";
import {
  FileCheck,
  ShieldCheck,
  Wrench,
  Truck as Delivery,
  Barcode,
  Calculator,
} from "lucide-react";
const navOrder = [
  0, 2, 6, 3, 4, 5, 32, 8, 12, 33, 34, 14, 35, 36, 37, 19, 38, 39, 22, 27, 31,
];
const more = [
  1, 7, 9, 10, 11, 13, 15, 16, 17, 18, 20, 21, 23, 24, 25, 26, 28, 29, 30,
];
const titles =
  "Dashboard|Centro de notificaciones|Asistente IA|Punto de venta|Ventas|Compras|Escanear factura|Facturas|Productos|Existencias|Movimientos|Categorías|Almacenes|Alertas de stock|Predicción de demanda|Clientes|Proveedores|Cuentas por cobrar|Cuentas por pagar|Ingresos y gastos|Flujo de caja|Rentabilidad|Reportes|Mi negocio|Usuarios|Configuración|Historial de actividad|Investigación|Arquitectura de IA|Viabilidad|Evaluación de impacto|Presentación del proyecto|Cotizaciones|Transferencias|Números de serie|Garantías|Servicio técnico|Entregas e instalaciones|Financiamiento|Clientes y proveedores".split(
    "|",
  );
const paths =
  "dashboard notificaciones asistente pos ventas compras escanear facturas productos existencias movimientos categorias almacenes alertas demanda clientes proveedores cobrar pagar gastos caja rentabilidad reportes negocio usuarios configuracion historial investigacion arquitectura viabilidad impacto presentacion cotizaciones transferencias series garantias taller entregas financiamiento relaciones".split(
    " ",
  );
const icons = [
  LayoutDashboard,
  Bell,
  Sparkles,
  ShoppingCart,
  Receipt,
  ShoppingBag,
  ScanLine,
  Files,
  Package,
  Boxes,
  ArrowRightLeft,
  Tags,
  Warehouse,
  TriangleAlert,
  ChartSpline,
  Users,
  Truck,
  Wallet,
  CreditCard,
  Coins,
  Landmark,
  TrendingUp,
  FileChartColumn,
  Store,
  UserRound,
  Settings,
  History,
  GraduationCap,
  BrainCircuit,
  Target,
  ClipboardCheck,
  Presentation,
  FileCheck,
  ArrowRightLeft,
  Barcode,
  ShieldCheck,
  Wrench,
  Delivery,
  Calculator,
  Users,
];
const sections: Record<number, string> = {
  0: "General",
  6: "Operaciones",
  8: "Inventario",
  35: "Servicios",
  19: "Finanzas",
  27: "Académico",
};
function csv(data: Row[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", Papa.unparse(data, { escapeFormulae: true })], {
      type: "text/csv",
    }),
  );
  a.download = "FacturaLens-" + day() + ".csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
function Table({ data }: { data: Row[] }) {
  const [sorting, onSortingChange] = state<SortingState>([]);
  const t = useReactTable({
    data,
    columns: Object.keys(data[0] || {}).map((k) => ({
      accessorKey: k,
      header: k,
    })),
    state: { sorting },
    onSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  return !data.length ? (
    <p>Sin registros en esta selección.</p>
  ) : (
    <div className="scroll">
      <table>
        <thead>
          {t.getHeaderGroups().map((g) => (
            <tr key={g.id}>
              {g.headers.map((h) => (
                <th key={h.id}>
                  <button onClick={h.column.getToggleSortingHandler()}>
                    {h.id}{" "}
                    {h.column.getIsSorted() === "asc"
                      ? "↑"
                      : h.column.getIsSorted()
                        ? "↓"
                        : ""}
                  </button>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {t.getRowModel().rows.map((r) => (
            <tr key={r.id}>
              {r.getVisibleCells().map((c) => (
                <td key={c.id}>{c.getValue() as React.ReactNode}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Plot({
  rows,
  keys,
  bar = false,
}: {
  rows: Row[];
  keys: string[];
  bar?: boolean;
}) {
  const Chart = bar ? BarChart : AreaChart;
  return (
    <div className="plot">
      <ResponsiveContainer width="100%" height="100%">
        <Chart data={rows} margin={{ top: 15, left: -10, right: 14 }}>
          <defs>
            <linearGradient id="blue" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            stroke="var(--line)"
            vertical={false}
            strokeDasharray="3 4"
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            minTickGap={20}
          />
          <YAxis
            tickFormatter={(n) =>
              Math.abs(n) >= 1000 ? round(n / 1000) + "k" : n
            }
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{ background: "var(--card)", borderRadius: 12 }}
          />
          {keys.map((k, i) =>
            bar ? (
              <Bar
                key={k}
                dataKey={k}
                fill={i ? "#059669" : "#2563eb"}
                radius={5}
              />
            ) : (
              <Area
                key={k}
                dataKey={k}
                type="monotone"
                strokeWidth={2.6}
                stroke={i ? "#f59e0b" : "#2563eb"}
                fill={i ? "transparent" : "url(#blue)"}
              />
            ),
          )}
        </Chart>
      </ResponsiveContainer>
    </div>
  );
}
function panel(
  title: string,
  content: React.ReactNode,
  extra?: React.ReactNode,
) {
  return (
    <section className="panel">
      <header>
        <h2>{title}</h2>
        {extra}
      </header>
      {content}
    </section>
  );
}
const print = (
  <button onClick={() => window.print()}>
    <Printer />
    Imprimir / PDF
  </button>
);
const options = (a: string[]) => a.map((x) => <option key={x}>{x}</option>);
export default function ERP() {
  const [d, set] = state<State>(),
    [id, space] = state("demo"),
    [page, route] = state(0),
    [dark, theme] = state(false),
    [compact, collapse] = state(false),
    [q, search] = state(""),
    [wh, warehouse] = state("Principal"),
    [cat, category] = state(""),
    [from, start] = state(day().slice(0, 7) + "-01"),
    [to, end] = state(day()),
    [draft, edit] = state<Invoice>(),
    [msg, notify] = state(""),
    [busy, wait] = state(false),
    [cart, basket] = state<Cart>([]),
    [method, pay] = state("Efectivo"),
    [paid, amount] = state(0),
    [party, customer] = state(""),
    [due, expires] = state(""),
    [receipt, show] = state<Row>(),
    [barcode, code] = state(""),
    [all, scope] = state(true);
  const [seller, setSeller] = state(""),
    [home, requestHome] = state(false),
    [install, requestInstall] = state(false);
  const [selected, product] = state<Product>(),
    [grid, tiles] = state(true),
    [lead, days] = state(7),
    [reportKey, changeReport] = state("Documentos"),
    [generative, generate] = state(false);
  function go(i: number) {
    window.history.pushState({}, "", "/" + paths[i]);
    route(i);
    search("");
    notify("");
    show(undefined);
    if (innerWidth < 960) collapse(false);
    window.scrollTo(0, 0);
  }
  async function enter(key: string) {
    try {
      wait(true);
      const data = await load(key);
      product(undefined);
      changeReport("Documentos");
      set(data);
      space(key);
      warehouse(data.warehouses[0]);
      scope(true);
      setSeller("");
      requestHome(false);
      requestInstall(false);
      edit(blank());
      basket([]);
      customer("");
      category("");
      show(undefined);
      search("");
      notify("");
      localStorage.lens = key;
    } catch (e) {
      notify((e as Error).message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    const read = () =>
      route(Math.max(0, paths.indexOf(location.pathname.slice(1))));
    read();
    window.onpopstate = read;
    theme(localStorage.lensTheme === "dark");
    const key =
      location.pathname === "/" ||
      new URLSearchParams(location.search).has("novahogar")
        ? "demo"
        : localStorage.lens || "demo";
    if (remote(key) && cloud)
      cloud.auth
        .getSession()
        .then(({ data }) => enter(data.session?.user.id || "demo"));
    else enter(remote(key) ? "demo" : key);
  }, []);
  if (!d || !draft)
    return (
      <div className="panel animate-pulse">
        {msg || "Preparando FacturaLens…"}
        {msg && <button onClick={() => enter("demo")}>Abrir demo</button>}
      </div>
    );
  const user = remote(id) ? id : id === "demo" ? "Demo" : "Local";
  const commit = async (
    action: string,
    fn: (s: State) => void,
    after?: (next: State) => void,
  ) => {
    if (busy) return;
    try {
      wait(true);
      const next = transaction(d, user, action, fn);
      await save(id, next);
      set(next);
      after?.(next);
      notify(action + " · Guardado");
    } catch (e) {
      notify("Error · " + (e as Error).message);
    } finally {
      wait(false);
    }
  };
  function scan(f = blank()) {
    edit(f);
    go(6);
  }
  const m = metrics(d, from, to, all ? "" : wh, cat),
    stats = m.stats;
  const month = metrics(d, day().slice(0, 7) + "-01"),
    low = m.products.filter((p) => p.active && m.stock(p) <= p.min);
  const dates = [
    ...new Set(
      [
        ...m.docs,
        ...d.expenses.filter((r) => r.date >= from && r.date <= to),
      ].map((a) => a.date),
    ),
  ].sort();
  const series = dates.map((date) => ({
    label: date.slice(8) + "/" + date.slice(5, 7),
    Ventas: sum(
      m.sales.filter((a) => a.date === date),
      (r) => r.total,
    ),
    Gastos: sum(
      d.expenses.filter((a) => a.date === date),
      (r) => r.amount,
    ),
    Caja: sum(
      d.payments.filter((a) => a.date === date),
      (r) => r.amount,
    ),
  }));
  const products = d.products.filter(
    (p) =>
      (!cat || p.category === cat) &&
      norm(
        [
          p.name,
          p.barcode,
          p.sku,
          p.extra.Color,
          p.extra.Marca,
          p.extra.Modelo,
        ].join(" "),
      ).includes(norm(q)),
  );
  const filters = (
    <div className="bar filters">
      <input
        aria-label="Desde"
        type="date"
        value={from}
        onChange={(e) => start(e.target.value)}
      />
      <input
        aria-label="Hasta"
        type="date"
        value={to}
        onChange={(e) => end(e.target.value)}
      />
      <select
        aria-label="Categoría"
        value={cat}
        onChange={(e) => category(e.target.value)}
      >
        <option value="">Todas las categorías</option>
        {options(d.categories)}
      </select>
      <select
        aria-label="Filtro almacén"
        value={all ? "" : wh}
        onChange={(e) => {
          scope(!e.target.value);
          if (e.target.value) warehouse(e.target.value);
        }}
      >
        <option value="">Todas las sucursales</option>
        {options(d.warehouses)}
      </select>
    </div>
  );
  const whSelect = (
    <select
      aria-label="Almacén de operación"
      value={wh}
      onChange={(e) => {
        warehouse(e.target.value);
        scope(false);
      }}
    >
      {options(d.warehouses)}
    </select>
  );
  const stockRows = m.products.map((p) => ({
    SKU: p.sku,
    Producto: p.name,
    Categoría: p.category,
    Stock: m.stock(p),
    Costo: round(p.cost),
    Precio: p.price,
    Valor: round(m.stock(p) * p.cost),
  }));
  const salesRows = m.docs.map((r) => ({
    Fecha: r.date,
    Documento: r.number,
    Tipo: r.type,
    Contacto: r.party,
    Total: r.total,
    Pendiente: r.balance,
    Almacén: r.wh,
  }));
  const top = m.products
    .map((p) => ({
      label: p.name,
      Unidades: sum<Row>(
        m.sales.flatMap((r) => r.items).filter((l) => l.sku === p.sku),
        (l) => l.n,
      ),
    }))
    .sort((a, b) => b.Unidades - a.Unidades);
  const profit = m.products
    .map((p) => {
      const lines: Row[] = m.sales
        .flatMap((s) => s.items)
        .filter((l) => l.sku === p.sku);
      const ventas = sum(lines, (l) => l.net),
        costo = sum(lines, (l) => l.n * l.cost);
      return {
        SKU: p.sku,
        Producto: p.name,
        Ventas: ventas,
        Costo: costo,
        Beneficio: round(ventas - costo),
      };
    })
    .sort((a, b) => b.Beneficio - a.Beneficio);
  const monthly = [...new Set<string>(dates.map((v) => v.slice(0, 7)))].map(
    (label) => {
      const rows = m.sales.filter((r) => r.date.startsWith(label));
      const Ingresos = sum(rows, (r) => r.total);
      return {
        label,
        Ingresos,
        Bruto: round(Ingresos - sum(rows, (r) => r.cost)),
      };
    },
  );
  const totals = (r: Row) =>
    Object.entries(r).map(([k, v]) => (
      <div className="row" key={k}>
        <span>{k}</span>
        <b>{v}</b>
      </div>
    ));
  const kpis = [
    ["Ventas", stats.Ventas, ShoppingCart],
    ["Beneficio bruto", stats["Beneficio bruto"], TrendingUp],
    ["Valor del inventario", stats.Inventario, Boxes],
    ["Por cobrar", stats["Por cobrar"], Wallet],
  ] as const;
  const branchStats = d.warehouses.map((w, j) => {
    const a = metrics(d, from, to, w, cat);
    return {
      Sucursal: w,
      Responsable: id === "demo" ? managers[j] || "Sin asignar" : user,
      Ventas: a.stats.Ventas,
      Bruto: a.stats["Beneficio bruto"],
      Valor: a.stats.Inventario,
      Disponibles: sum(a.products, (p) => available(d, p, w)),
    };
  });
  const dashboard = (
    <>
      {filters}
      <div className="stats">
        {kpis.map(([label, n, Icon], i) => (
          <section className="panel" key={label}>
            <header>
              <Icon />
              {label}
            </header>
            <strong>{fmt(n)}</strong>
            <small>
              {
                [
                  "Hoy · " + fmt(metrics(d, day()).stats.Ventas),
                  "Margen · " +
                    (stats.Ventas
                      ? round((stats["Beneficio bruto"] / stats.Ventas) * 100) +
                        " %"
                      : "—"),
                  m.products.filter((p) => p.active).length +
                    " productos activos",
                  "Pendiente de cobro",
                ][i]
              }
            </small>
          </section>
        ))}
      </div>
      <div className="wide">
        {panel(
          "Ventas y gastos",
          <Plot rows={series} keys={["Ventas", "Gastos"]} />,
          <small>
            <i /> Ventas　
            <i className="orange" /> Gastos
          </small>,
        )}
        <section className="hero">
          <ScanLine />
          <h2>Escanea una factura</h2>
          <p>
            Convierte una foto en una compra y actualiza tus existencias al
            confirmar.
          </p>
          <button onClick={() => scan()}>
            Escanear factura <ArrowUpRight />
          </button>
          <small>JPG, PNG, WebP o PDF</small>
        </section>
      </div>
      <div className="wide">
        {panel(
          "Actividad reciente",
          <Table
            data={salesRows
              .slice(-5)
              .reverse()
              .map(({ Documento, Contacto, Total, Tipo }) => ({
                Documento,
                Contacto,
                Tipo,
                Total: fmt(Total),
              }))}
          />,
          <button onClick={() => go(7)}>Ver facturas →</button>,
        )}
        {panel(
          "Inteligencia de negocio",
          <>
            <p>
              {low.length} referencias bajo el mínimo o agotadas. Revisa la
              reposición antes de vender.
            </p>
            {low.slice(0, 4).map((p) => (
              <div className="row" key={p.sku}>
                {p.name}
                <b className="warn">{m.stock(p)} uds.</b>
              </div>
            ))}
            <button onClick={() => go(14)}>Analizar demanda →</button>
          </>,
          <Sparkles />,
        )}
      </div>
      <div className="grid2">
        {panel(
          "Resumen del período",
          <>
            {totals(
              Object.fromEntries(
                Object.entries(stats).map(([k, v]) => [k, fmt(v)]),
              ),
            )}
            <p>
              Gastos, caja y saldos son globales. Inventario y saldos al día de
              hoy. Por categoría se muestran compras antes de impuestos.
            </p>
          </>,
        )}
        {panel(
          "Ventas por sucursal",
          <Plot
            rows={branchStats.map((a) => ({
              ...a,
              label: a.Sucursal.replace("Sucursal ", ""),
            }))}
            keys={["Ventas", "Bruto"]}
            bar
          />,
        )}
        {panel(
          "Posventa",
          totals({
            "Garantías activas": d.warranties.filter(
              (x) =>
                x.until >= day() &&
                x.status === "Activa" &&
                (all || x.wh === wh),
            ).length,
            "Entregas pendientes": d.deliveries.filter(
              (x) =>
                !["Entregada", "Cancelada"].includes(x.Estado) &&
                (all || x.Sucursal === wh),
            ).length,
            "Sin ventas en 90 días": m.products.filter(
              (p) =>
                !d.moves.some(
                  (r) =>
                    r.sku === p.sku &&
                    r.type === "Venta" &&
                    r.date >= day(-90) &&
                    (all || r.wh === wh),
                ),
            ).length,
          }),
        )}
        {panel("Flujo diario", <Plot rows={series} keys={["Caja"]} bar />)}
        {panel(
          "Rentabilidad mensual",
          <Plot rows={monthly} keys={["Ingresos", "Bruto"]} bar />,
        )}
        {panel(
          "Actividad del mes · negocio completo",
          totals({
            Ventas: fmt(month.stats.Ventas),
            Compras: fmt(month.stats.Compras),
            "Gastos operativos": fmt(month.stats.Gastos),
            "Stock bajo (incluye agotados)": low.length,
            Agotados: low.filter((p) => m.stock(p) === 0).length,
          }),
        )}
        {panel(
          "Más vendidos",
          <Plot rows={top.slice(0, 5)} keys={["Unidades"]} bar />,
        )}
        {panel(
          "Menor rotación",
          <Plot rows={top.slice(-5)} keys={["Unidades"]} bar />,
        )}
        {panel(
          "Inventario por categoría",
          <Plot
            rows={d.categories.map((label) => ({
              label,
              Valor: sum(
                stockRows.filter((r) => r.Categoría === label),
                (r) => r.Valor,
              ),
            }))}
            keys={["Valor"]}
            bar
          />,
        )}
        {panel(
          "Compras por proveedor",
          <Plot
            rows={[...new Set(m.buys.map((r) => r.party))].map((label) => ({
              label,
              Compras: sum(
                m.buys.filter((r) => r.party === label),
                (r) => r.total,
              ),
            }))}
            keys={["Compras"]}
            bar
          />,
        )}
      </div>
    </>
  );
  function add(sku: string) {
    if (d!.products.some((p) => p.sku === sku && controlled(p))) {
      basket([...cart, { sku, n: 1, discount: 0 }]);
      return;
    }
    basket(
      cart.some((l) => l.sku === sku)
        ? cart.map((l) => (l.sku === sku ? { ...l, n: l.n + 1 } : l))
        : [...cart, { sku, n: 1, discount: 0 }],
    );
  }
  const total = sum(
    cart,
    (l) => d.products.find((p) => p.sku === l.sku)!.price * l.n - l.discount,
  );
  const pos = (
    <div className="split">
      {panel(
        "Catálogo",
        <>
          <div className="bar">
            <input
              placeholder="Marca, modelo, SKU o código"
              value={q}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && products.length === 1) {
                  add(products[0].sku);
                  search("");
                }
              }}
            />
            <select value={cat} onChange={(e) => category(e.target.value)}>
              <option value="">Todas las categorías</option>
              {options(d.categories)}
            </select>
          </div>
          <Camera read={search} />
          <div className="tiles">
            {products
              .filter((p) => p.active)
              .map((p) => (
                <button
                  key={p.sku}
                  disabled={!available(d, p, wh)}
                  onClick={() => add(p.sku)}
                >
                  <small>
                    {p.sku} · {available(d, p, wh)} uds.
                  </small>
                  {p.extra.Imagen && (
                    <img src={p.extra.Imagen} width="130" alt="" />
                  )}
                  <b>{p.name}</b>
                  <small>
                    {d.warehouses
                      .map(
                        (w, j) =>
                          (["SD", "STI", "LR", "CD"][j] || w) +
                          " " +
                          available(d, p, w),
                      )
                      .join(" · ")}
                  </small>
                  {fmt(p.price)}
                </button>
              ))}
          </div>
        </>,
        whSelect,
      )}
      {panel(
        "Carrito",
        <>
          {!cart.length && <p>Selecciona artículos del catálogo.</p>}
          {cart.map((l, index) => (
            <fieldset key={index}>
              {d.products.some((p) => p.sku === l.sku && controlled(p)) && (
                <label>
                  Número de serie
                  <select
                    aria-label="Serie"
                    value={l.serial || ""}
                    onChange={(e) =>
                      basket(
                        cart.map((a) =>
                          a === l ? { ...l, serial: e.target.value } : a,
                        ),
                      )
                    }
                  >
                    <option value="">Selecciona una serie disponible</option>
                    {options(
                      d.serials
                        .filter(
                          (a) =>
                            a.sku === l.sku &&
                            a.status === "Disponible" &&
                            a.wh === wh,
                        )
                        .map((a) => a.code)
                        .reverse(),
                    )}
                  </select>
                </label>
              )}
              <header>
                {d.products.find((p) => p.sku === l.sku)?.name}
                <button
                  title="Quitar"
                  onClick={() => basket(cart.filter((x) => x !== l))}
                >
                  <Trash2 />
                </button>
              </header>
              <div className="grid2">
                {(["n", "discount"] as const).map((k) => (
                  <label key={k}>
                    {k === "n" ? "Cantidad" : "Descuento RD$"}
                    <input
                      type="number"
                      min="0"
                      readOnly={
                        k === "n" &&
                        d.products.some((p) => p.sku === l.sku && controlled(p))
                      }
                      value={l[k]}
                      onChange={(e) =>
                        basket(
                          cart.map((a) =>
                            a === l ? { ...a, [k]: +e.target.value } : a,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <label>
            Vendedor
            <input
              placeholder={
                id === "demo"
                  ? managers[d.warehouses.indexOf(wh)] || user
                  : user
              }
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
            />
          </label>
          <label className="bar">
            <input
              type="checkbox"
              checked={home}
              onChange={(e) => requestHome(e.target.checked)}
            />
            Entrega a domicilio
          </label>
          <label className="bar">
            <input
              type="checkbox"
              checked={install}
              onChange={(e) => requestInstall(e.target.checked)}
            />
            Instalación
          </label>
          <label>
            Cliente
            <input
              list="clients"
              value={party}
              onChange={(e) => customer(e.target.value)}
            />
          </label>
          <datalist id="clients">
            {options(
              d.contacts.filter((c) => c.kind === "Cliente").map((c) => c.name),
            )}
          </datalist>
          <label>
            Método de pago
            <select value={method} onChange={(e) => pay(e.target.value)}>
              {options([
                "Efectivo",
                "Transferencia",
                "Tarjeta",
                "Crédito",
                "Mixto",
              ])}
            </select>
          </label>
          {method === "Mixto" && (
            <label>
              Pago inicial en efectivo
              <input
                type="number"
                value={paid}
                onChange={(e) => amount(+e.target.value)}
              />
            </label>
          )}
          {["Crédito", "Mixto"].includes(method) && (
            <label>
              Vencimiento
              <input
                type="date"
                value={due}
                onChange={(e) => expires(e.target.value)}
              />
            </label>
          )}
          <h2>Total · {fmt(total)}</h2>
          <Button
            disabled={!cart.length}
            onClick={() =>
              commit(
                "Venta registrada",
                (s) => {
                  check(
                    !cart.some((l) => l.discount) ||
                      confirm("¿Autorizas los descuentos de la venta?"),
                    "Descuento no autorizado",
                  );
                  sell(s, cart, wh, party, method, paid, user, day(), due);
                  const bill = s.docs.at(-1)!;
                  bill.seller =
                    seller ||
                    (id === "demo"
                      ? managers[d.warehouses.indexOf(wh)]
                      : user) ||
                    user;
                  if (home || install)
                    s.deliveries.push({
                      Factura: bill.number,
                      Cliente: bill.party,
                      Productos: cart.map((l) => l.sku).join(", "),
                      Instalación: install ? "Sí" : "No",
                      Estado: "Pendiente",
                      Sucursal: wh,
                    });

                  if (
                    party &&
                    !s.contacts.some(
                      (c) => c.kind === "Cliente" && c.name === party,
                    )
                  )
                    s.contacts.push({ kind: "Cliente", name: party });
                },
                (next) => {
                  basket([]);
                  requestHome(false);
                  requestInstall(false);
                  go(4);
                  show(next.docs.at(-1));
                },
              )
            }
          >
            Confirmar venta
          </Button>
        </>,
      )}
    </div>
  );
  const docs = d.docs
    .filter((r) => all || r.wh === wh)
    .filter((r) =>
      page === 4
        ? ["Venta", "Devolución"].includes(r.type)
        : page === 5
          ? r.type === "Compra"
          : true,
    )
    .slice()
    .reverse();
  const history = panel(
    "Documentos registrados",
    <Table
      data={docs.map((r) => ({
        Fecha: r.date,
        Documento: (
          <button className="link" onClick={() => show(r)}>
            {r.number}
          </button>
        ),
        Tipo: r.type,
        Contacto: r.party,
        Total: fmt(r.total),
        Pendiente: fmt(r.balance),
      }))}
    />,
    <Button onClick={() => (page === 4 ? go(3) : scan())}>
      <Plus />
      {page === 4 ? "Nueva venta" : "Nueva compra"}
    </Button>,
  );
  const alerts = warnings(d),
    skus = d.products.map((p) => p.sku),
    predictions =
      page === 14 || page === 22 || page === 2
        ? d.products.map((p) => forecast(d, p, lead, all ? "" : wh))
        : [];
  const report = (title: string, data: Row[]) =>
    panel(
      title,
      <Table data={data} />,
      <div className="bar">
        <button disabled={!data.length} onClick={() => csv(data)}>
          CSV
        </button>
        {print}
      </div>,
    );
  const kind = page === 15 ? "Cliente" : "Proveedor",
    docType = page === 15 || page === 17 ? "Venta" : "Compra";
  const statements = d.docs.filter((r) => r.type === docType);
  const activity = d.moves
    .slice()
    .reverse()
    .map((r) => ({
      Fecha: r.date,
      SKU: r.sku,
      Almacén: r.wh,
      Tipo: r.type,
      Cantidad: r.delta,
      Antes: r.before,
      Después: r.after,
      Documento: r.ref,
      Responsable: r.user,
      Motivo: r.notes,
    }));
  const expenses = d.expenses.map((r) => ({
    Fecha: r.date,
    Categoría: r.category,
    Gasto: r.amount,
  }));
  const cash = d.payments.map((r) => ({
    Fecha: r.date,
    Referencia: d.docs.find((x) => x.id === r.ref)?.number || "Gasto",
    Método: r.method,
    Importe: r.amount,
  }));
  const details = (contact: string) =>
    statements.filter((r) => r.party === contact);
  const contacts = (type: string) =>
    d.contacts
      .filter((c) => c.kind === type)
      .map((c) => {
        const list = d.docs.filter(
          (r) =>
            r.party === c.name &&
            r.type === (type === "Cliente" ? "Venta" : "Compra"),
        );
        return {
          Nombre: c.name,
          Teléfono: c["Teléfono?"] || "",
          Correo: c["Correo?"] || "",
          RNC: c.rnc || c["RNC?"] || "",
          Operaciones: list.length,
          Total: sum(list, (r) => r.total),
          Pendiente: sum(list, (r) => r.balance),
          Última:
            list
              .map((r) => r.date)
              .sort()
              .at(-1) || "",
          Notas: c["Notas?"] || "",
        };
      });
  const people = (
    <>
      {panel(
        "Registrar " + kind.toLowerCase(),
        <Form
          fields={{
            Nombre: "text",
            "Teléfono?": "tel",
            "Correo?": "email",
            "RNC?": "text",
            "Dirección?": "text",
            "Contacto?": "text",
            "Condiciones?": "text",
            "Notas?": "text",
          }}
          submit={(r) =>
            commit("Contacto registrado", (s) => {
              check(
                !s.contacts.some(
                  (c) => c.kind === kind && norm(c.name) === norm(r.Nombre),
                ),
                "Contacto repetido",
              );
              s.contacts.push({ ...r, name: r.Nombre, kind });
            })
          }
        />,
      )}
      {report("Directorio", contacts(kind))}
      {report(
        "Historial por artículo",
        statements
          .slice()
          .reverse()
          .flatMap((r) =>
            r.items.map((l: Row) => ({
              Contacto: r.party,
              Fecha: r.date,
              Factura: r.number,
              SKU: l.sku,
              Cantidad: l.n,
              Unitario: round(l.net / l.n),
            })),
          ),
      )}
    </>
  );
  const accounts = panel(
    "Saldos pendientes",
    statements.filter((r) => r.balance).length ? (
      statements
        .filter((r) => r.balance)
        .map((r) => (
          <div key={r.id} className="row">
            <span>
              {r.party} · {r.number} · {r.due || "Sin plazo"} · {fmt(r.balance)}
            </span>
            <button
              onClick={() => {
                const amount = Number(
                  prompt("Importe a aplicar", String(r.balance)),
                );
                if (amount > 0)
                  commit("Abono registrado", (s) => {
                    const x = s.docs.find((x) => x.id === r.id)!;
                    check(
                      round(amount) > 0 && round(amount) <= x.balance,
                      "Importe inválido",
                    );
                    x.balance = round(x.balance - amount);
                    s.payments.push({
                      ref: x.id,
                      date: day(),
                      amount: round(amount) * (page === 17 ? 1 : -1),
                      method: page === 17 ? "Cobro" : "Pago",
                    });
                  });
              }}
            >
              Abonar
            </button>
          </div>
        ))
    ) : (
      <p>Sin saldos pendientes.</p>
    ),
  );
  const attributes = [
    "Descripción",
    "Marca",
    "Proveedor",
    "Mayorista",
    "Unidad",
    "Modelo",
    "Subcategoría",
    "Especificaciones",
    "Dimensiones",
    "Peso",
    "Voltaje",
    "Consumo",
    "Garantía",
    "Promoción",
    "Ubicación",
    "Instalación",
    "Entrega",
    "Serie",
    "Color",
    "Presentación",
    "Capacidad",
    "Material",
    "Imagen",
  ];
  const catalog = (
    <>
      <div className="bar">
        <Button onClick={() => product(item())}>Nuevo producto</Button>
        <button onClick={() => tiles(!grid)}>
          {grid ? "Tabla" : "Cuadrícula"}
        </button>
        <select value={cat} onChange={(e) => category(e.target.value)}>
          <option value="">Todas las categorías</option>
          {options(d.categories)}
        </select>
        <button
          onClick={() =>
            csv(
              products.map((p) => ({
                SKU: p.sku,
                Nombre: p.name,
                Precio: p.price,
                Código: p.barcode,
                Categoría: p.category,
              })),
            )
          }
        >
          Exportar CSV
        </button>
        <label className="btn">
          Importar CSV
          <input
            className="sr-only"
            type="file"
            accept=".csv"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file)
                Papa.parse<Row>(file, {
                  header: true,
                  skipEmptyLines: true,
                  complete: ({ data }) =>
                    commit("Catálogo importado", (s) => {
                      for (const r of data) {
                        check(
                          r.SKU &&
                            r.Nombre &&
                            Number.isFinite(+r.Precio) &&
                            +r.Precio >= 0 &&
                            !s.products.some(
                              (p) =>
                                norm(p.sku) === norm(r.SKU) ||
                                (r.Código && p.barcode === r.Código),
                            ),
                          "Verifica SKU, Nombre, Precio y duplicados",
                        );
                        s.products.push({
                          ...item(r.SKU, r.Nombre, +r.Precio),
                          barcode: r.Código || "",
                          category: s.categories.includes(r.Categoría)
                            ? r.Categoría
                            : "General",
                        });
                      }
                    }),
                });
            }}
          />
        </label>
      </div>
      {selected?.sku &&
        panel(
          selected.name,
          <>
            <img src={selected.extra.Imagen || undefined} width="210" alt="" />
            {totals({
              ...selected.extra,
              Imagen: undefined,
              ...selected.stock,
            })}
            <h2>Historial de precios</h2>
            <Table data={d.prices.filter((r) => r.sku === selected.sku)} />
            <h2>Ventas y movimientos</h2>
            <Table data={activity.filter((r) => r.SKU === selected.sku)} />
          </>,
        )}
      {selected &&
        panel(
          selected.sku ? "Editar referencia" : "Producto o variante",
          <Form
            key={selected.sku}
            initial={{
              SKU: selected.sku,
              Nombre: selected.name,
              Precio: selected.price,
              "Código?": selected.barcode,
              Mínimo: selected.min,
              Máximo: selected.max,
              Categoría: selected.category,
              Estado: selected.active ? "Activo" : "Inactivo",
              ...Object.fromEntries(
                attributes.map((k) => [k + "?", selected.extra[k] || ""]),
              ),
            }}
            fields={{
              SKU: "text",
              Nombre: "text",
              Precio: "number",
              "Código?": "text",
              Mínimo: "number",
              Máximo: "number",
              Categoría: d.categories,
              Estado: ["Activo", "Inactivo"],
              ...Object.fromEntries(
                attributes.map((k) => [
                  k + "?",
                  ["Serie", "Instalación", "Entrega"].includes(k)
                    ? ["No", "Sí"]
                    : "text",
                ]),
              ),
            }}
            submit={(r) =>
              commit(
                "Producto guardado",
                (s) => {
                  check(
                    (!selected.sku || r.SKU === selected.sku) &&
                      norm(r.SKU) &&
                      r.SKU !== "NEW" &&
                      !s.products.some(
                        (p) =>
                          p.sku !== selected.sku &&
                          (norm(p.sku) === norm(r.SKU) ||
                            (r["Código?"] && r["Código?"] === p.barcode)),
                      ) &&
                      r.Mínimo <= r.Máximo,
                    "SKU inmutable, código repetido o límites incorrectos",
                  );
                  const p = {
                    ...selected,
                    sku: r.SKU,
                    name: r.Nombre,
                    price: r.Precio,
                    barcode: r["Código?"],
                    min: r.Mínimo,
                    max: r.Máximo,
                    category: r.Categoría,
                    active: r.Estado === "Activo",
                    extra: {
                      ...selected.extra,
                      ...Object.fromEntries(
                        attributes.map((k) => [k, r[k + "?"]]),
                      ),
                    },
                  };
                  if (
                    selected.sku &&
                    s.moves.some((m) => m.sku === selected.sku)
                  )
                    check(
                      controlled(selected) === controlled(p),
                      "No se puede cambiar control de series con movimientos",
                    );
                  s.prices.push({ sku: p.sku, date: day(), price: p.price });
                  if (selected.sku)
                    s.products = s.products.map((x) =>
                      x.sku === p.sku ? p : x,
                    );
                  else s.products.push(p);
                },
                () => product(undefined),
              )
            }
          />,
          <button onClick={() => product(undefined)}>Cerrar</button>,
        )}
      {grid ? (
        <div className="tiles">
          {products.map((p) => (
            <button key={p.sku} onClick={() => product(p)}>
              {p.extra.Imagen && <img width="85" src={p.extra.Imagen} alt="" />}
              <b>{p.name}</b>
              {p.sku} · {qty(p)} uds. · {fmt(p.price)}
            </button>
          ))}
        </div>
      ) : (
        panel(
          "Referencias y variantes",
          <Table
            data={products.map((p) => ({
              SKU: p.sku,
              Nombre: (
                <button
                  onClick={() => {
                    product(p);
                    window.scrollTo(0, 0);
                  }}
                >
                  {p.name}
                </button>
              ),
              Categoría: p.category,
              Stock: qty(p),
              Promedio: fmt(p.cost),
              Adquisición: fmt(p.last),
              Precio: fmt(p.price),
              Estado: p.active ? "Activo" : "Inactivo",
              Acción: (
                <button
                  onClick={() => {
                    if (confirm("¿Eliminar referencia sin historial?"))
                      commit(
                        "Referencia eliminada",
                        (s) => {
                          check(
                            !s.moves.some((r) => r.sku === p.sku) &&
                              !s.quotes.some((x) => x.sku === p.sku) &&
                              !cart.some((r) => r.sku === p.sku) &&
                              !s.orders.some((r) => r.sku === p.sku),
                            "Conserva el historial desactivando el producto",
                          );
                          s.products = s.products.filter(
                            (x) => x.sku !== p.sku,
                          );
                        },
                        () => product(undefined),
                      );
                  }}
                >
                  Eliminar
                </button>
              ),
            }))}
          />,
        )
      )}
    </>
  );
  const movements = (
    <>
      {panel(
        "Registrar movimiento",
        <Form
          fields={{
            SKU: skus,
            Tipo: [
              "Entrada",
              "Salida",
              "Daño",
              "Pérdida",
              "Devolución cliente",
              "Devolución proveedor",
              "Conteo físico",
            ],
            Cantidad: "number",
            Destino: d.warehouses,
            Motivo: "text",
            Documento: "text",
          }}
          submit={(r) =>
            commit("Movimiento registrado", (s) => {
              const p = s.products.find((p) => p.sku === r.SKU);
              check(p && Number.isInteger(r.Cantidad), "Revisa las unidades");
              check(
                !controlled(p),
                "Usa el módulo de series para artículos controlados",
              );
              const delta =
                r.Tipo === "Conteo físico"
                  ? r.Cantidad - (p.stock[wh] || 0)
                  : r.Cantidad *
                    (["Entrada", "Devolución cliente"].includes(r.Tipo)
                      ? 1
                      : -1);
              check(
                r.Tipo !== "Transferencia" || wh !== r.Destino,
                "Selecciona otro almacén",
              );
              move(
                s,
                p.sku,
                wh,
                delta,
                r.Tipo,
                r.Documento,
                day(),
                user,
                r.Motivo,
              );
              if (r.Tipo === "Transferencia")
                move(
                  s,
                  p.sku,
                  r.Destino,
                  -delta,
                  r.Tipo,
                  r.Documento,
                  day(),
                  user,
                  r.Motivo,
                );
            })
          }
        />,
        whSelect,
      )}
      <p>
        Los ajustes y devoluciones afectan unidades al costo vigente. Registra
        los reembolsos por separado. Usa compras para fijar el costo de entrada.
      </p>
      {report("Trazabilidad", activity)}
    </>
  );
  const orders = (
    <>
      {panel(
        "Crear orden · sin modificar stock",
        <Form
          fields={{
            Proveedor: d.contacts
              .filter((c) => c.kind === "Proveedor")
              .map((c) => c.name),
            SKU: skus,
            Cantidad: "int",
            Costo: "number",
          }}
          submit={(r) =>
            commit("Orden creada", (s) => {
              check(r.Proveedor && r.SKU, "Crea proveedor y producto primero");
              s.orders.push({
                id: crypto.randomUUID(),
                party: r.Proveedor,
                sku: r.SKU,
                pending: r.Cantidad,
                n: r.Cantidad,
                price: r.Costo,
              });
            })
          }
        />,
      )}
      {panel(
        "Órdenes",
        <Table
          data={d.orders.map((o) => ({
            Proveedor: o.party,
            SKU: o.sku,
            Pedido: o.n,
            Pendiente: o.pending,
            Estado: o.pending ? (
              <button
                onClick={() =>
                  scan({
                    ...blank(),
                    order: o.id,
                    supplier: o.party,
                    date: day(),
                    subtotal: String(round(o.pending * o.price)),
                    total: String(round(o.pending * o.price)),
                    lines: [
                      {
                        ...blank().lines[0],
                        name: d.products.find((p) => p.sku === o.sku)!.name,
                        sku: o.sku,
                        link: o.sku,
                        count: String(o.pending),
                        price: String(o.price),
                      },
                    ],
                  })
                }
              >
                Recibir
              </button>
            ) : (
              "Completa"
            ),
          }))}
        />,
      )}
    </>
  );
  const type = page === 11 ? "categories" : "warehouses";
  const reports: Record<string, Row[]> = {
    Comisiones: [...new Set(m.sales.map((r) => r.seller))].map((v) => ({
      Vendedor: v,
      Base: sum(
        m.sales.filter((s) => s.seller === v),
        (r) => r.total,
      ),
      "Ejemplo al 1 %": round(
        sum(
          m.sales.filter((s) => s.seller === v),
          (r) => r.total,
        ) * 0.01,
      ),
    })),
    Sucursales: branchStats,
    Vendedores: [...new Set(m.sales.map((r) => r.seller))].map((v) => ({
      Vendedor: v,
      Ventas: sum(
        m.sales.filter((s) => s.seller === v),
        (r) => r.total,
      ),
    })),
    Documentos: salesRows,
    Ventas: salesRows.filter((r) => r.Tipo === "Venta"),
    Compras: salesRows.filter((r) => r.Tipo === "Compra"),
    "Beneficio por producto": profit,
    Inventario: stockRows,
    Movimientos: activity,
    Clientes: contacts("Cliente"),
    Proveedores: contacts("Proveedor"),
    Gastos: expenses,
    Caja: cash,
    Pendientes: d.docs
      .filter((r) => r.balance)
      .map((r) => ({
        Fecha: r.date,
        Documento: r.number,
        Tipo: r.type,
        Saldo: r.balance,
      })),
    Rentabilidad: [stats],
    Pronóstico: predictions,
  };
  async function advisor(text: string) {
    const asks = text.toLowerCase(),
      risk = predictions.filter((p) => p.Comprar > 0),
      s = month.stats;
    let result: Row = {
      Diagnóstico: /compr|riesgo|agot/.test(asks)
        ? "Revisa la reposición de " + risk.map((p) => p.Producto).join(", ")
        : /acumul|promoc/.test(asks)
          ? alerts
              .filter((r) => /máximo|Sin ventas/.test(r.Evidencia))
              .map((r) => r.Referencia)
              .join(", ") || "Sin exceso detectado"
          : /pendiente|proveedor/.test(asks)
            ? alerts
                .filter((r) => [16, 17, 18].includes(r.path))
                .map((r) => r.Referencia + " " + r.Evidencia)
                .join(" · ") || "Sin alertas"
            : "Resultado operativo mensual " + fmt(s["Resultado operativo"]),
      Evidencia:
        "Inventario " +
        fmt(s.Inventario) +
        " · Flujo " +
        fmt(s["Flujo neto"]) +
        " · Por pagar " +
        fmt(s["Por pagar"]),
      Recomendaciones:
        "Contrasta las existencias físicas con los pedidos abiertos.",
      Acciones:
        risk
          .slice(0, 4)
          .map((p) => p.SKU + " · " + p.Comprar + " uds.")
          .join(", ") || "Revisar vencimientos",
      Supuestos: "Mes natural y plazo de " + lead + " días",
      Limitaciones: "Ventas registradas, sin estimar demanda perdida.",
    };
    const reply = retailAnswer(d!, text);
    if (reply) result.Diagnóstico = reply;
    if (generative) {
      try {
        wait(true);
        const body = new FormData();
        body.set("q", text);
        if (!remote(id))
          body.set(
            "state",
            JSON.stringify({
              ...d,
              contacts: [],
              chat: [],
              survey: [],
              pilot: [],
              drafts: [],
              audit: [],
              docs: d!.docs.map(
                ({
                  type,
                  total,
                  cost,
                  date,
                  number,
                  balance,
                  due,
                  wh,
                  seller,
                  items,
                  party,
                }) => ({
                  type,
                  total,
                  cost,
                  date,
                  number,
                  wh,
                  items,
                  party: type === "Compra" ? party : undefined,
                  balance,
                  due,
                }),
              ),
            }),
          );
        result = await ai(id, body);
      } catch (e) {
        notify((e as Error).message);
        return;
      } finally {
        wait(false);
      }
    }
    await commit("Análisis generado", (s) =>
      s.chat.unshift({
        text,
        result,
        source: generative ? "OpenAI" : "Reglas locales · sin IA generativa",
      }),
    );
  }
  const assistant = (
    <>
      {panel(
        "Consultas del negocio",
        <>
          <label className="bar">
            <input
              type="checkbox"
              checked={generative}
              onChange={(e) => generate(e.target.checked)}
            />{" "}
            Usar OpenAI y enviar resumen financiero
          </label>
          <div className="bar">
            {[
              "Televisores Samsung disponibles",
              "Neveras LG",
              "¿Puedo transferir mercancía?",
              "Inversión en muebles",
              "Sin ventas en 90 días",
              "Garantías por vencer",
              "Rentabilidad por sucursal",
              "¿Cuánto gané este mes?",
              "¿Qué debo comprar?",
              "¿Qué mercancía está acumulada?",
              "Facturas pendientes",
              "Flujo de caja",
            ].map((t) => (
              <button key={t} onClick={() => advisor(t)}>
                {t}
              </button>
            ))}
          </div>
          <Form
            fields={{ Pregunta: "text" }}
            title="Consultar"
            submit={(r) => advisor(r.Pregunta)}
          />
        </>,
      )}
      {d.chat.map((r, i) => (
        <div key={i}>
          {panel(r.text, totals(r.result), <small>{r.source}</small>)}
        </div>
      ))}
    </>
  );
  return (
    <div
      className={"shell " + (compact ? "small " : "") + (dark ? "dark" : "")}
    >
      <aside>
        <button className="brand" onClick={() => go(0)}>
          <svg
            viewBox="0 0 40 40"
            width="36"
            height="36"
            fill="none"
            stroke="white"
            strokeWidth="2.3"
            strokeLinecap="round"
          >
            <rect width="40" height="40" rx="11" fill="#2563eb" stroke="none" />
            <path d="M8 15V9h6m12 0h6v6m0 11v5h-6m-12 0H8v-5M14 27V14h12v13l-3-2-3 2-3-2-3 2M11 21h6l3-3 3 2 5-4" />
          </svg>
          <span>
            FacturaLens <em>AI</em>
            <small>Enterprise Management</small>
          </span>
        </button>
        <div className="business">
          <b>{d.name}</b>
          <small>
            {id === "demo"
              ? "Tecnología y confort para tu hogar."
              : "Gestión empresarial"}
          </small>
          <select
            aria-label="Sucursal"
            value={all ? "" : wh}
            onChange={(e) => {
              scope(!e.target.value);
              if (e.target.value) warehouse(e.target.value);
            }}
          >
            <option value="">Todas las sucursales</option>
            {options(d.warehouses)}
          </select>
        </div>
        <nav>
          {navOrder.map((i) => {
            const t = titles[i];
            const Icon = icons[i];
            return (
              <div key={t}>
                {sections[i] && <small>{sections[i]}</small>}
                <button
                  className={page === i ? "active" : ""}
                  title={t}
                  onClick={() => go(i)}
                >
                  <Icon />
                  <span>{t}</span>
                </button>
              </div>
            );
          })}
          <details open={more.includes(page)}>
            <summary>Más herramientas</summary>
            {more.map((i) => (
              <button key={i} onClick={() => go(i)}>
                {titles[i]}
              </button>
            ))}
          </details>
        </nav>
        <button onClick={() => go(23)}>
          <Store />
          <span>{d.name}</span>
        </button>
      </aside>
      <div className="body">
        <div className="top">
          <button title="Menú" onClick={() => collapse(!compact)}>
            <PanelLeft />
          </button>
          <div className="search">
            <Search />
            <input
              placeholder="Buscar en el negocio…"
              value={q}
              onChange={(e) => {
                if (page !== 3 && page !== 8) {
                  go(8);
                  category("");
                }
                search(e.target.value);
              }}
            />
          </div>
          <select
            aria-label="Negocio"
            value={id}
            onChange={(e) => enter(e.target.value)}
          >
            <option value="demo">NovaHogar · Demo</option>
            <option value="local">Mi empresa local</option>
            {remote(id) && <option value={id}>{d.name}</option>}
          </select>
          <button
            title="Tema"
            onClick={() => {
              theme(!dark);
              localStorage.lensTheme = dark ? "light" : "dark";
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button title="Notificaciones" onClick={() => go(1)}>
            <Bell />
          </button>
          <button className="avatar" onClick={() => go(24)}>
            {d.name
              .split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2)}
          </button>
        </div>
        <motion.main
          key={id + "-" + page}
          initial={{ opacity: 0.6, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <header>
            <div>
              <h1>{page === 0 ? "Resumen del negocio" : titles[page]}</h1>
              <p>
                {d.name} ·{" "}
                {id === "demo"
                  ? "Demostración con datos simulados"
                  : remote(id)
                    ? "Supabase"
                    : "Guardado en este navegador"}
              </p>
            </div>
            <div className="bar">
              {page === 6 ? (
                whSelect
              ) : (
                <button onClick={() => scan()}>
                  <ScanLine />
                  Escanear factura
                </button>
              )}
              {page !== 3 && (
                <Button onClick={() => go(3)}>
                  <Plus />
                  Nueva venta
                </Button>
              )}
            </div>
          </header>
          {busy && <div className="animate-pulse">Procesando…</div>}
          {msg && (
            <button
              className={"toast " + (msg.startsWith("Error") ? "warn" : "")}
              onClick={() => notify("")}
            >
              {msg} ×
            </button>
          )}
          {page === 12 && (
            <>
              <div className="bar">
                {whSelect}
                <button onClick={() => go(9)}>Existencias</button>
                <button onClick={() => go(10)}>Movimientos</button>
              </div>
              <Matrix d={d} wh={wh} />
            </>
          )}
          {page === 39 &&
            panel(
              "Directorio comercial",
              <>
                <div className="bar">
                  <button onClick={() => go(15)}>Clientes</button>
                  <button onClick={() => go(16)}>Proveedores</button>
                  <button onClick={() => go(17)}>Por cobrar</button>
                  <button onClick={() => go(18)}>Por pagar</button>
                </div>
                <Table
                  data={[...contacts("Cliente"), ...contacts("Proveedor")]}
                />
              </>,
            )}
          {page >= 32 && page <= 38 && (
            <>
              <div className="bar">{whSelect}</div>
              <Retail
                key={wh}
                d={d}
                page={page}
                wh={wh}
                user={user}
                commit={commit}
                go={go}
              />
            </>
          )}
          {page === 0 && id === "demo" && (
            <details className="tour">
              <summary>Recorrido de 90 segundos · NovaHogar</summary>
              <p>
                1. Carga el ejemplo, revisa las cinco coincidencias y confirma
                la compra. 2. En el punto de venta elige el Smart TV, una serie
                FAC001 y el cliente. 3. Comprueba el certificado y consulta la
                reposición.
              </p>
              <div className="bar">
                <button onClick={() => scan()}>Recibir factura</button>
                <button onClick={() => go(3)}>Vender</button>
                <button onClick={() => go(35)}>Garantía</button>
                <button onClick={() => go(2)}>Consultar IA</button>
              </div>
            </details>
          )}
          {page === 0 && dashboard}
          {page === 3 && pos}
          {page === 6 && (
            <Scanner
              key={id}
              d={d}
              id={id}
              original={draft}
              save={(f) =>
                commit("Borrador guardado", (s) => {
                  s.drafts = [...s.drafts.filter((a) => a.id !== f.id), f];
                })
              }
              finish={(f) =>
                commit(
                  "Compra registrada",
                  (s) => purchase(s, f, wh, user),
                  () => go(5),
                )
              }
            />
          )}
          {page === 7 &&
            d.drafts.map((f) => (
              <button key={f.id} onClick={() => scan(f)}>
                Abrir borrador · {f.number || f.supplier || f.id}
              </button>
            ))}
          {[4, 5, 7].includes(page) && history}
          {receipt && (
            <div className="overlay">
              <section className="panel receipt">
                <header>
                  <h2>
                    {receipt.type} · {receipt.number}
                  </h2>
                  <button onClick={() => show(undefined)}>Cerrar</button>
                </header>
                <p>
                  {d.name} · {receipt.date} · {receipt.party}
                </p>
                <Table
                  data={receipt.items.map((r: Row) => ({
                    SKU: r.sku,
                    Serie: r.serial || "—",
                    Cantidad: r.n,
                    Neto: fmt(r.net),
                  }))}
                />
                <h2>Total {fmt(receipt.total)}</h2>
                <p>Recibo interno. Sin validez como comprobante fiscal DGII.</p>
                {receipt.type === "Venta" &&
                  !receipt.balance &&
                  !d.docs.some((x) => x.reversal === receipt.id) && (
                    <button
                      onClick={() =>
                        confirm(
                          "¿Devolver toda la venta y registrar reembolso?",
                        ) &&
                        commit(
                          "Devolución " + receipt.number,
                          (s) => compensate(s, receipt.id, user),
                          () => show(undefined),
                        )
                      }
                    >
                      Devolver venta completa
                    </button>
                  )}
                {receipt.hash && (
                  <button
                    onClick={async () => {
                      const a = document.createElement("a");
                      a.href = await view(id, receipt.hash);
                      a.target = "_blank";
                      a.rel = "noopener";
                      a.click();
                    }}
                  >
                    Ver original
                  </button>
                )}
                {print}
              </section>
            </div>
          )}
          {page === 9 && (
            <>
              {filters}
              {panel("Valoración al costo", <Table data={stockRows} />)}
            </>
          )}
          {page === 21 && (
            <>
              {filters}
              {report("Beneficio por producto", profit)}
              {panel(
                "Rentabilidad",
                totals(
                  Object.fromEntries(
                    Object.entries(stats).map(([k, v]) => [k, fmt(v)]),
                  ),
                ),
              )}
            </>
          )}
          {[1, 13].includes(page) &&
            panel(
              "Revisión de hoy",
              <Table
                data={alerts
                  .filter((a) => page === 1 || ![17, 18].includes(a.path))
                  .map(({ path, ...a }) => ({
                    ...a,
                    Acción: <button onClick={() => go(path)}>Revisar</button>,
                  }))}
              />,
            )}
          {page === 2 && assistant}
          {page === 5 && orders}
          {page === 8 && catalog}
          {page === 10 && movements}
          {[11, 12].includes(page) &&
            panel(
              titles[page],
              <>
                <Form
                  fields={{ Nombre: "text" }}
                  submit={(r) =>
                    commit("Registro creado", (s) => {
                      check(
                        norm(r.Nombre) &&
                          !s[type].some((n) => norm(n) === norm(r.Nombre)),
                        "Nombre vacío o repetido",
                      );
                      s[type].push(r.Nombre);
                    })
                  }
                />
                {d[type].map((n) => (
                  <div key={n} className="row">
                    {n}
                    <b>
                      {type === "categories"
                        ? d.products.filter((p) => p.category === n).length +
                          " referencias"
                        : sum(d.products, (p) => p.stock[n] || 0) + " unidades"}
                    </b>
                  </div>
                ))}
              </>,
            )}
          {page === 14 && (
            <>
              <label>
                Plazo de entrega (días)
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={lead}
                  onChange={(e) =>
                    days(Math.min(365, Math.max(1, +e.target.value)))
                  }
                />
              </label>
              <p>
                Hasta 365 días con disponibilidad. Selecciona la sucursal en la
                barra lateral. Evaluación cronológica en el último 20 %, con
                actualización diaria. Se elige menor MAE (unidades). WAPE usa
                ventas observadas. Cobertura en días. Seguridad = MAE × raíz del
                plazo, redondeada hacia arriba. Se consideran día, mes,
                temporada y descuentos previos. No se estiman ventas perdidas.
              </p>
              {report("Reposición sugerida", predictions)}
            </>
          )}
          {[15, 16].includes(page) && people}
          {[17, 18].includes(page) && accounts}
          {page === 19 && (
            <>
              {panel(
                "Gasto pagado",
                <Form
                  fields={{
                    Fecha: "date",
                    Categoría: [
                      "Alquiler",
                      "Electricidad",
                      "Agua",
                      "Internet",
                      "Nómina",
                      "Publicidad",
                      "Transporte",
                      "Servicios",
                      "Otros",
                    ],
                    Importe: "number",
                  }}
                  initial={{ Fecha: day() }}
                  submit={(r) =>
                    commit("Gasto registrado", (s) => {
                      check(
                        r.Fecha <= day() && r.Importe > 0,
                        "Fecha o importe inválido",
                      );
                      s.expenses.push({
                        date: r.Fecha,
                        amount: round(r.Importe),
                        category: r.Categoría,
                      });
                      s.payments.push({
                        date: r.Fecha,
                        amount: -round(r.Importe),
                        method: "Gasto",
                      });
                    })
                  }
                />,
              )}
              {report("Gastos", expenses)}
              {report(
                "Ingresos por venta",
                salesRows.filter((r) => r.Tipo === "Venta"),
              )}
            </>
          )}
          {page === 20 && report("Flujo de caja", cash.slice().reverse())}
          {page === 22 && (
            <>
              {filters}
              <select
                value={reportKey}
                onChange={(e) => changeReport(e.target.value)}
              >
                {options(Object.keys(reports))}
              </select>
              <p>
                El período y la categoría filtran documentos y rentabilidad.
                Existencias al día de hoy. Los demás informes incluyen el
                historial completo.
              </p>
              {report(reportKey, reports[reportKey])}
            </>
          )}
          {page === 23 &&
            panel(
              "Perfil del negocio",
              <Form
                key={id}
                fields={{ Nombre: "text" }}
                initial={{ Nombre: d.name }}
                submit={(r) =>
                  commit("Perfil guardado", (s) => {
                    s.name = r.Nombre;
                  })
                }
              />,
            )}
          {page === 24 &&
            panel(
              "Cuenta y permisos",
              <>
                <p>
                  {remote(id)
                    ? "Propietario · " + id
                    : "Perfil local en este dispositivo. Cada cuenta en la nube tiene su propio espacio."}
                </p>
                {remote(id) ? (
                  <button
                    onClick={async () => {
                      await cloud?.auth.signOut();
                      await enter("demo");
                    }}
                  >
                    Cerrar sesión
                  </button>
                ) : cloud ? (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const fd = new FormData(e.currentTarget),
                        creds = {
                          email: String(fd.get("email")),
                          password: String(fd.get("password")),
                        };
                      const { data, error } = await ((
                        e.nativeEvent as SubmitEvent
                      ).submitter?.id === "new"
                        ? cloud!.auth.signUp(creds)
                        : cloud!.auth.signInWithPassword(creds));
                      if (error)
                        notify("Error de acceso. Comprueba tus datos.");
                      else if (data.session) enter(data.session.user.id);
                      else notify("Revisa el correo para confirmar tu cuenta.");
                    }}
                  >
                    <input
                      type="email"
                      name="email"
                      placeholder="Correo"
                      required
                    />
                    <input
                      type="password"
                      name="password"
                      required
                      minLength={8}
                      placeholder="Contraseña"
                    />
                    <Button>Entrar</Button>
                    <button id="new">Crear cuenta</button>
                  </form>
                ) : (
                  <p>
                    Configura las variables de Supabase para activar el acceso
                    con correo y contraseña.
                  </p>
                )}
              </>,
            )}
          {page === 25 &&
            panel(
              "Preferencias",
              <>
                <button
                  onClick={() => {
                    theme(!dark);
                    localStorage.lensTheme = dark ? "light" : "dark";
                  }}
                >
                  Cambiar tema
                </button>
                {id === "demo" && (
                  <button
                    onClick={() => {
                      if (confirm("¿Restablecer los registros de NovaHogar?"))
                        commit(
                          "Demo restablecida",
                          (s) => Object.assign(s, seed(), { rev: s.rev }),
                          () => {
                            basket([]);
                            warehouse(branches[0]);
                            scope(true);
                            category("");
                            edit(blank());
                            product(undefined);
                            go(0);
                          },
                        );
                    }}
                  >
                    Reiniciar demostración
                  </button>
                )}
              </>,
            )}
          {page === 26 &&
            report(
              "Auditoría",
              d.audit
                .slice()
                .reverse()
                .map((r) => ({
                  Fecha: r.date,
                  Usuario: r.user,
                  Acción: r.action,
                  Versión: r.rev,
                })),
            )}
          {page >= 27 && page <= 31 && (
            <Academy
              page={page}
              d={d}
              commit={commit}
              go={go}
              demo={id === "demo"}
            />
          )}
        </motion.main>
      </div>
    </div>
  );
}
