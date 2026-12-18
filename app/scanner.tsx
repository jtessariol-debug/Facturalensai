import { useEffect, useState } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Upload,
  Camera,
  Sparkles,
  FileText,
  Trash2,
} from "lucide-react";
import {
  Invoice,
  State,
  blank,
  sample,
  match,
  exactSku,
  linkInvoice,
  linkIssue,
  math,
  line,
  fmt,
  duplicate,
  check,
} from "./core";
import { upload, view, ai } from "./store";
import { Button } from "./button";
export function Scanner({
  d,
  id,
  original,
  finish,
  save,
}: {
  d: State;
  id: string;
  original: Invoice;
  finish: (f: Invoice) => void;
  save: (f: Invoice) => void;
}) {
  const [f, set] = useState(() => linkInvoice(d, original)),
    [url, src] = useState(""),
    [busy, wait] = useState(false),
    [zoom, z] = useState(1),
    [angle, rotate] = useState(0),
    [error, err] = useState("");
  useEffect(() => {
    let active = true,
      u = "";
    src("");
    if (f.hash)
      view(id, f.hash)
        .then((v) => {
          u = v;
          if (active) src(v);
        })
        .catch(() => err("No se pudo abrir el original"));
    return () => {
      active = false;
      if (u.startsWith("blob:")) URL.revokeObjectURL(u);
    };
  }, [f.hash, id]);
  const update = (v: Partial<Invoice>) => set({ ...f, ...v });
  async function select(file?: File) {
    if (!file || busy) return;
    try {
      wait(true);
      err("");
      check(
        file.size <= 4000000 &&
          file.size > 0 &&
          ["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(
            file.type,
          ),
        "Usa PDF, JPG, PNG o WebP de hasta 4 MB",
      );
      const head = Array.from(
        new Uint8Array(await file.slice(0, 12).arrayBuffer()),
        (n) => n.toString(16).padStart(2, "0"),
      ).join("");
      check(
        (
          {
            "image/png": /^89504e470d0a1a0a/,
            "image/webp": /^52494646........57454250/,
            "image/jpeg": /^ffd8ff/,
            "application/pdf": /^255044462d/,
          } as Record<string, RegExp>
        )[file.type]?.test(head),
        "El tipo de archivo no coincide con el contenido",
      );
      const hash = await upload(id, file);
      set({ ...blank(), hash, file: file.type });
    } catch (e) {
      err((e as Error).message);
    } finally {
      wait(false);
    }
  }
  async function extract() {
    if (
      !confirm(
        "¿Enviar el documento a OpenAI para extraer sus campos? Comprueba que tienes autorización.",
      )
    )
      return;
    try {
      wait(true);
      err("");
      const body = new FormData();
      body.append("file", await (await fetch(url)).blob(), "factura");
      const r = await ai(id, body);
      set(
        linkInvoice(d, {
          ...f,
          ...r,
          lines: r.lines.map((l: object) => ({ ...line(), ...l })),
        }),
      );
    } catch (e) {
      err((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const amounts = math(f),
    dup = duplicate(d, f);
  const fields = {
    supplier: "Proveedor",
    rnc: "RNC",
    ncf: "NCF",
    number: "Número de factura",
    date: "Emisión",
    due: "Vencimiento",
    currency: "Moneda",
    terms: "Condiciones de pago",
    subtotal: "Subtotal neto",
    itbis: "ITBIS",
    other: "Otros impuestos",
    total: "Total",
  };
  const example = sample();
  const issues = f.lines.map((l) => linkIssue(d, f, l));
  const pending = issues.flatMap((message, i) => (message ? [i + 1] : []));
  return (
    <>
      <div className="bar">
        <a className="btn" href="/factura-demo.pdf" download>
          Descargar factura PDF
        </a>
        <Button
          disabled={busy}
          onClick={() => {
            set(linkInvoice(d, sample()));
            err("");
          }}
        >
          <FileText />
          Cargar factura de ejemplo
        </Button>
        <button
          disabled={busy || !f.lines.length}
          onClick={() => set(linkInvoice(d, f, true))}
        >
          Aceptar todas las coincidencias exactas
        </button>
        <button onClick={() => set(blank())}>Entrada manual</button>
        <span className="tag">Borrador · sin registrar</span>
      </div>
      <div className="split">
        <section className="panel viewer">
          <header>
            <h2>Documento original</h2>
            <div className="bar">
              <button
                title="Acercar"
                onClick={() => z(Math.min(3, zoom + 0.25))}
              >
                <ZoomIn />
              </button>
              <button
                title="Alejar"
                onClick={() => z(Math.max(0.5, zoom - 0.25))}
              >
                <ZoomOut />
              </button>
              <button title="Rotar" onClick={() => rotate(angle + 90)}>
                <RotateCw />
              </button>
            </div>
          </header>
          <div
            className="drop"
            onDrop={(e) => {
              e.preventDefault();
              select(e.dataTransfer.files[0]);
            }}
            onDragOver={(e) => e.preventDefault()}
          >
            {!url && f.number !== example.number && (
              <>
                <Upload />
                <h2>Arrastra tu factura aquí</h2>
                <p>PDF, JPG, PNG o WebP · hasta 4 MB</p>
              </>
            )}
            <div className="bar">
              <label className="btn">
                <Upload />
                Subir archivo
                <input
                  className="sr-only"
                  disabled={busy}
                  type="file"
                  accept="application/pdf,image/png,image/jpeg,image/webp"
                  onChange={(e) => select(e.target.files?.[0])}
                />
              </label>
              <label className="btn">
                <Camera />
                Cámara
                <input
                  className="sr-only"
                  disabled={busy}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => select(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>
          <div className="paper">
            <div
              style={{
                transform: "rotate(" + angle + "deg) scale(" + zoom + ")",
                transformOrigin: "center",
              }}
            >
              {url ? (
                f.file === "application/pdf" ? (
                  <iframe
                    title="PDF · usa los controles del visor para cambiar de página"
                    src={url}
                  />
                ) : (
                  <img src={url} alt="Factura original" />
                )
              ) : (
                f.number === example.number && (
                  <article>
                    <small>FACTURA SIMULADA · DEMO</small>
                    <h1>{example.supplier}</h1>
                    {example.number} · {example.date}
                    <hr />
                    {example.lines.map((l) => (
                      <div className="row" key={l.name}>
                        {l.name} · {l.count} × {l.price}
                        <b>{fmt(+l.price * +l.count)}</b>
                      </div>
                    ))}
                    <h2>
                      Subtotal RD$ 921,000 · ITBIS RD$ 165,780 · Total RD$
                      1,086,780
                    </h2>
                  </article>
                )
              )}
            </div>
          </div>
          {url && (
            <Button disabled={busy} onClick={extract}>
              <Sparkles />
              Extraer con IA
            </Button>
          )}
          {busy && <p className="animate-pulse">Procesando documento…</p>}
          {error && <p role="alert">{error}</p>}
          <p>
            Pulsa Extraer con IA para enviar el archivo a OpenAI y completar la
            revisión. Si la IA no está disponible, puedes escribir los datos o
            cargar la factura de ejemplo.
          </p>
        </section>
        <section className="panel">
          <h2>Revisión de factura</h2>
          <p>
            Los campos vacíos están pendientes. Revisa cada valor antes de
            confirmar.
          </p>
          <div className="grid2">
            {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
              <label key={k}>
                {fields[k]}
                {!f[k] ? " · vacío" : ""}
                <input
                  type={["date", "due"].includes(k) ? "date" : "text"}
                  value={f[k]}
                  onChange={(e) => update({ [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
          {f.lines.map((l, i) => {
            const suggest =
                !l.link &&
                (match(d, l, f.supplier) ||
                  d.products.find((p) => p.sku === l.semantic)?.sku),
              change = (v: Partial<typeof l>) =>
                update({
                  lines: f.lines.map((r, j) =>
                    i === j
                      ? {
                          ...r,
                          ...v,
                          ...(v.sku !== undefined
                            ? {
                                link:
                                  exactSku(d, v.sku) ||
                                  (r.link === "NEW" ? "NEW" : ""),
                              }
                            : {}),
                        }
                      : r,
                  ),
                });
            return (
              <fieldset
                key={i}
                style={
                  issues[i]
                    ? {
                        borderColor: "#d97706",
                        background: "rgba(245,158,11,.07)",
                      }
                    : undefined
                }
              >
                <header>
                  <b>
                    Artículo {i + 1} ·{" "}
                    {issues[i] ||
                      (l.link === "NEW"
                        ? "Se creará al confirmar"
                        : "Vinculado a " + l.link)}
                  </b>
                  <button
                    title="Quitar línea"
                    onClick={() =>
                      update({ lines: f.lines.filter((_, j) => i !== j) })
                    }
                  >
                    <Trash2 />
                  </button>
                </header>
                <div className="grid2">
                  {Object.entries({
                    name: "Descripción",
                    sku: "SKU",
                    brand: "Marca",
                    model: "Modelo",
                    serials: "Series separadas por coma",
                    barcode: "Código de barras",
                    unit: "Unidad",
                    count: "Cantidad",
                    price: "Costo unitario",
                    discount: "Descuento total",
                    lot: "Lote",
                    expiry: "Caducidad",
                    ...(l.link === "NEW" ? { sale: "Precio de venta" } : {}),
                  }).map(([k, t]) => (
                    <label key={k}>
                      {t}
                      <input
                        value={String(l[k as keyof typeof l] ?? "")}
                        onChange={(e) => change({ [k]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <label>
                  Vincular con
                  <select
                    value={l.link}
                    onChange={(e) => change({ link: e.target.value })}
                  >
                    <option value="">Elige un producto</option>
                    <option value="NEW">Crear producto nuevo</option>
                    {d.products.map((p) => (
                      <option key={p.sku} value={p.sku}>
                        {p.name} · {p.sku}
                      </option>
                    ))}
                  </select>
                </label>
                {l.link === "NEW" && (
                  <label className="bar">
                    <input
                      type="checkbox"
                      checked={l.track}
                      onChange={(e) => change({ track: e.target.checked })}
                    />{" "}
                    Exigir serie
                  </label>
                )}
                <p>
                  Las unidades controladas sin serie quedan bloqueadas para
                  venta.
                </p>
                {!l.link && !exactSku(d, l.sku) && (
                  <button onClick={() => change({ link: "NEW" })}>
                    Crear producto nuevo
                  </button>
                )}
                {suggest && !l.link && (
                  <button
                    className="link"
                    onClick={() => change({ link: suggest })}
                  >
                    Vincular sugerencia · {suggest}
                  </button>
                )}
              </fieldset>
            );
          })}
          <button onClick={() => update({ lines: [...f.lines, line()] })}>
            + Agregar línea
          </button>
          <div className="row">
            Subtotal calculado <b>{fmt(amounts.subtotal)}</b>
          </div>
          <div className="row">
            Total calculado <b>{fmt(amounts.total)}</b>
          </div>
          {(+f.total !== amounts.total || +f.subtotal !== amounts.subtotal) && (
            <p role="alert">
              Diferencia en los importes. Revisa cantidades, descuentos e
              impuestos.
            </p>
          )}
          {dup && (
            <p role="alert">Factura duplicada. Ya se registró el documento.</p>
          )}
          <label className="bar">
            <input
              type="checkbox"
              checked={f.credit}
              onChange={(e) => update({ credit: e.target.checked })}
            />{" "}
            Compra a crédito
          </label>
          <label className="bar">
            <input
              type="checkbox"
              checked={f.recover}
              onChange={(e) => update({ recover: e.target.checked })}
            />{" "}
            ITBIS recuperable
          </label>
          <div className="bar">
            <button onClick={() => save(f)}>Guardar borrador</button>
            {pending.length > 0 && (
              <p role="status">
                Revisa los artículos pendientes · {pending.join(", ")}
              </p>
            )}
            <Button
              disabled={dup || busy || !!pending.length || !f.lines.length}
              onClick={() => finish(f)}
            >
              Confirmar compra
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
