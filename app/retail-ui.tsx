import { useState as state, useRef, useEffect } from "react";
import { Form } from "./forms";
import {
  State,
  Row,
  controlled,
  available,
  registerSerial,
  move,
  sell,
  day,
  check,
  fmt,
  sum,
  norm,
  round,
} from "./core";
import { stages, transfer, plan, payLoan } from "./retail";
import { Table, panel } from "./erp";
export function Camera({ read }: { read: (s: string) => void }) {
  const video = useRef<HTMLVideoElement>(null),
    [on, set] = state(false);
  useEffect(() => {
    if (!on) return;
    let stream: MediaStream | undefined,
      active = true;
    async function run() {
      try {
        const Detector = (window as any).BarcodeDetector;
        if (!Detector) throw Error();
        const detector = new Detector();
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        video.current!.srcObject = stream;
        while (active) {
          await new Promise((r) => setTimeout(r, 400));
          if (!active) break;
          const [hit] = await detector.detect(video.current);
          if (hit) {
            read(hit.rawValue);
            set(false);
            break;
          }
        }
      } catch {
        if (active) {
          set(false);
          alert(
            "Cámara o lector no disponible. Usa un lector USB o ingresa el código.",
          );
        }
      }
    }
    run();
    return () => {
      active = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [on]);
  return (
    <>
      <button type="button" onClick={() => set(!on)}>
        {on ? "Cerrar" : "Leer con cámara"}
      </button>
      {on && <video muted autoPlay playsInline ref={video} />}
    </>
  );
}
type Args = {
  page: number;
  d: State;
  wh: string;
  user: string;
  go: (n: number) => void;
  commit: (
    action: string,
    fn: (s: State) => void,
    after?: (s: State) => void,
  ) => void;
};
export function Retail({ d, page, wh, user, go, commit }: Args) {
  const [limit, setLimit] = state(150);
  const [q, set] = state(""),
    [doc, open] = state<Row>(),
    [sku, pick] = state(d.products[0]?.sku || ""),
    [photo, attach] = state(""),
    [date, choose] = state(""),
    [amount, change] = state(1);
  const p = d.products.find((x) => x.sku === sku),
    skus = d.products.map((p) => p.sku);
  const search = (
    <div className="bar">
      <input
        placeholder="Serie, cliente, SKU o factura"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <Camera read={set} />
    </div>
  );
  const filter = (r: Row) => norm(Object.values(r).join(" ")).includes(norm(q));
  const selector = (
    <label>
      Producto
      <select value={sku} onChange={(e) => pick(e.target.value)}>
        {d.products.map((x) => (
          <option key={x.sku} value={x.sku}>
            {x.sku} · {x.name}
          </option>
        ))}
      </select>
    </label>
  );
  const modal = doc && (
    <div className="overlay">
      <section className="panel receipt">
        <header>
          <h2>
            {d.name} · {doc.title}
          </h2>
          <button onClick={() => open(undefined)}>Cerrar</button>
        </header>
        {doc.img && <img width="125" alt="" src={doc.img} />}
        {Object.entries(doc)
          .filter(([k]) => !["img", "title"].includes(k))
          .map(([k, v]) => (
            <div key={k} className="row">
              {k}
              <b>{String(v)}</b>
            </div>
          ))}
        <p>Documento interno de demostración · sin validez fiscal.</p>
        <button onClick={() => window.print()}>Imprimir / PDF</button>
      </section>
    </div>
  );
  if (page === 33)
    return (
      <>
        {panel(
          "Nuevo traslado desde " + wh,
          <>
            {selector}
            <Form
              fields={{
                Destino: d.warehouses.filter((w) => w !== wh),
                Cantidad: "int",
                "Series?": "text",
              }}
              initial={{ Cantidad: 1 }}
              submit={(r) =>
                commit("Traslado creado", (s) => {
                  check(
                    p && r.Destino && r.Cantidad <= available(s, p, wh),
                    "Revisa destino y disponibilidad",
                  );
                  s.transfers.push({
                    id: "TR-" + (s.transfers.length + 1),
                    sku,
                    from: wh,
                    to: r.Destino,
                    n: r.Cantidad,
                    series: r["Series?"] || "",
                    status: stages[0],
                    log: [],
                  });
                })
              }
            />
            {p && controlled(p) && (
              <p>
                Separa las series con comas. Disponibles:{" "}
                {d.serials
                  .filter(
                    (x) =>
                      x.wh === wh && x.sku === sku && x.status === "Disponible",
                  )
                  .map((x) => x.code)
                  .join(", ")}
              </p>
            )}
          </>,
        )}
        {panel(
          "Traslados",
          <Table
            data={d.transfers
              .map((t, i) => {
                const n = stages.indexOf(t.status);
                return {
                  Referencia: t.id,
                  Origen: t.from,
                  Destino: t.to,
                  SKU: t.sku,
                  Unidades: t.n,
                  Estado: t.status,
                  Acciones: (
                    <div className="bar">
                      {n >= 0 && n < 4 && (
                        <button
                          onClick={() =>
                            commit(t.id + " · " + stages[n + 1], (s) =>
                              transfer(s, i, stages[n + 1], user),
                            )
                          }
                        >
                          {["Solicitar", "Aprobar", "Despachar", "Recibir"][n]}
                        </button>
                      )}
                      {n >= 0 && n < 3 && (
                        <button
                          onClick={() =>
                            confirm("¿Cancelar traslado?") &&
                            commit("Traslado cancelado", (s) =>
                              transfer(s, i, "Cancelada", user),
                            )
                          }
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  ),
                };
              })
              .reverse()}
          />,
        )}
      </>
    );
  if (page === 34) {
    const serials = d.serials
      .filter((a) => a.wh === wh && filter(a))
      .sort(
        (a, b) =>
          Number(b.status === "Pendiente") - Number(a.status === "Pendiente"),
      );
    return (
      <>
        {search}
        {panel(
          "Series · " + wh,
          <>
            <p>
              {serials.length} resultados. Se muestran hasta {limit}{" "}
              coincidencias. Las series pendientes no se pueden vender.
            </p>
            {serials.length > limit && (
              <button onClick={() => setLimit(limit + 150)}>Mostrar más</button>
            )}
            <Table
              data={serials.slice(0, limit).map((a) => ({
                SKU: a.sku,
                Serie: a.code || (
                  <button
                    onClick={() => {
                      const code = prompt("Escanea o ingresa la serie");
                      if (code)
                        commit("Serie registrada", (s) =>
                          registerSerial(
                            s,
                            s.serials[d.serials.indexOf(a)],
                            code,
                          ),
                        );
                    }}
                  >
                    Asignar serie
                  </button>
                ),
                Estado: a.status,
                Recepción: a.date,
                Proveedor: a.supplier,
                Compra: a.ref,
                Venta: a.sale,
                Cliente: a.customer,
                Fecha: a.sold,
                Garantía: a.until,
                Acción: ["Disponible", "Dañada"].includes(a.status) ? (
                  <button
                    onClick={() =>
                      commit("Estado de serie actualizado", (s) => {
                        const x = s.serials[d.serials.indexOf(a)];
                        check(
                          a.status === "Dañada" ||
                            available(
                              d,
                              d.products.find((p) => p.sku === a.sku)!,
                              wh,
                            ) > 0,
                          "Existencias reservadas",
                        );
                        x.status =
                          x.status === "Disponible" ? "Dañada" : "Disponible";
                      })
                    }
                  >
                    {a.status === "Disponible" ? "Marcar daño" : "Recuperar"}
                  </button>
                ) : null,
              }))}
            />
          </>,
        )}
      </>
    );
  }
  if (page === 35)
    return (
      <>
        {search}
        {modal}
        {panel(
          "Certificados y reclamaciones",
          <Table
            data={d.warranties
              .filter(filter)
              .slice()
              .reverse()
              .map((a) => {
                const status =
                  a.until < day() && a.status === "Activa"
                    ? "Vencida"
                    : a.status;
                const values = {
                  Factura: a.number,
                  Cliente: a.customer,
                  SKU: a.sku,
                  Serie: a.serial,
                  Compra: a.date,
                  Meses: a.months,
                  Vigencia: a.until,
                };
                return {
                  ...values,
                  Estado: (
                    <select
                      disabled={status === "Anulada"}
                      value={status}
                      onChange={(e) => {
                        const v = e.target.value;
                        commit("Garantía " + a.number, (s) => {
                          s.warranties[d.warranties.indexOf(a)].status = v;
                        });
                      }}
                    >
                      {[
                        "Activa",
                        "Vencida",
                        "En revisión",
                        "Reclamación abierta",
                        "Reclamación resuelta",
                        "Anulada",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  ),
                  Certificado: (
                    <button
                      onClick={() =>
                        open({
                          title: "Garantía interna",
                          ...values,
                          Estado: status,
                          Condiciones: a.terms,
                        })
                      }
                    >
                      Certificado
                    </button>
                  ),
                };
              })}
          />,
        )}
      </>
    );
  if (page === 36)
    return (
      <>
        {panel(
          "Ingreso al taller · " + wh,
          <>
            <label>
              Fotografía opcional (500 KB)
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (
                    file.size > 500000 ||
                    !["image/png", "image/jpeg"].includes(file.type)
                  )
                    return alert("Usa JPG o PNG hasta 500 KB");
                  const reader = new FileReader();
                  reader.onload = () => attach(String(reader.result));
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            <Form
              fields={{
                Cliente: "text",
                SKU: skus,
                "Serie?": "text",
                Problema: "text",
                Técnico: "text",
                Recepción: "date",
                Entrega: "date",
                Costo: "number",
              }}
              initial={{ Recepción: day(), Entrega: day(7), Costo: 0 }}
              submit={(r) =>
                commit(
                  "Ingreso técnico",
                  (s) => {
                    const sn = s.serials.find(
                      (a) => a.code === r["Serie?"] && a.sku === r.SKU,
                    );
                    const product = s.products.find((a) => a.sku === r.SKU);
                    check(
                      product &&
                        (!controlled(product) ||
                          (sn &&
                            ["Vendido", "Disponible", "Dañada"].includes(
                              sn.status,
                            ))),
                      "Serie no localizada o en servicio",
                    );
                    if (sn) {
                      check(
                        sn.status === "Vendido" ||
                          (sn.wh === wh && available(s, product, wh) > 0) ||
                          (sn.wh === wh && sn.status === "Dañada"),
                        "Revisa la ubicación y reservas",
                      );
                      sn.beforeService = sn.status;
                      sn.status = "En servicio";
                    }
                    s.services.push({
                      ...r,
                      Estado: "Recibido",
                      Sucursal: wh,
                      Foto: photo,
                      Diagnóstico: "",
                    });
                  },
                  () => attach(""),
                )
              }
            />
          </>,
        )}
        {d.services.map((r, i) => (
          <div key={i}>
            {panel(
              r.Cliente + " · " + r.SKU,
              <>
                {r.Foto && (
                  <img width="120" src={r.Foto} alt="Estado al recibir" />
                )}
                <p>
                  {r.Problema} · {r.Técnico} · {r.Recepción} · {r["Serie?"]}
                </p>
                <Form
                  fields={{
                    Estado: [
                      "Recibido",
                      "En diagnóstico",
                      "Esperando repuestos",
                      "En reparación",
                      "Reparado",
                      "Entregado",
                    ],
                    Diagnóstico: "text",
                    Costo: "number",
                    Entrega: "date",
                  }}
                  initial={r}
                  submit={(v) =>
                    commit("Taller actualizado", (s) => {
                      check(r.Estado !== "Entregado", "Orden cerrada");
                      s.services[i] = v;
                      const sn = s.serials.find(
                        (a) => a.code && a.code === r["Serie?"],
                      );
                      if (sn && v.Estado === "Entregado")
                        sn.status = sn.beforeService;
                    })
                  }
                />
              </>,
            )}
          </div>
        ))}
      </>
    );
  if (page === 37) {
    const fields = {
      Cliente: "text",
      Dirección: "text",
      Productos: "text",
      Fecha: "date",
      Horario: "time",
      Conductor: "text",
      Vehículo: "text",
      Costo: "number",
      Instalación: ["No", "Sí"],
      Estado: [
        "Pendiente",
        "Programada",
        "En ruta",
        "Entregada",
        "Reprogramada",
        "Cancelada",
      ],
    };
    return (
      <>
        {panel(
          "Nueva entrega",
          <Form
            fields={fields}
            initial={{ Fecha: day(1), Costo: 0 }}
            submit={(r) =>
              commit("Entrega creada", (s) =>
                s.deliveries.push({ ...r, Sucursal: wh }),
              )
            }
          />,
        )}
        {panel(
          "Agenda de entregas",
          <>
            <label>
              Fecha
              <input
                type="date"
                value={date}
                onChange={(e) => choose(e.target.value)}
              />
            </label>
            <div className="bar">
              {[...new Set(d.deliveries.map((a) => a.Fecha || "Sin fecha"))]
                .sort()
                .map((t) => (
                  <button
                    key={t}
                    onClick={() => choose(t === "Sin fecha" ? "" : t)}
                  >
                    {t} ·{" "}
                    {
                      d.deliveries.filter((x) => (x.Fecha || "Sin fecha") === t)
                        .length
                    }
                  </button>
                ))}
            </div>
          </>,
        )}
        {d.deliveries.map((r, i) =>
          !date || r.Fecha === date ? (
            <div key={i}>
              {panel(
                r.Estado +
                  " · " +
                  (r.Factura || r.Cliente) +
                  " · " +
                  r.Sucursal,
                <Form
                  fields={fields}
                  initial={r}
                  submit={(v) =>
                    commit("Entrega actualizada", (s) => {
                      s.deliveries[i] = v;
                    })
                  }
                />,
              )}
            </div>
          ) : null,
        )}
      </>
    );
  }

  if (page === 38)
    return (
      <>
        {panel(
          "Simulación de financiamiento interno",
          <>
            <p>
              Ejemplo independiente de las cuentas comerciales. Tasa nominal
              anual. Cargos en primera cuota. No evalúa ni aprueba crédito.
            </p>
            <Form
              fields={{
                Cliente: "text",
                Precio: "number",
                Inicial: "number",
                Tasa: "number",
                Plazo: "int",
                Frecuencia: ["Mensual", "Quincenal", "Semanal"],
                Cargos: "number",
              }}
              initial={{
                Precio: 33000,
                Inicial: 3000,
                Tasa: 12,
                Plazo: 12,
                Cargos: 0,
              }}
              title="Calcular y guardar ejemplo"
              submit={(r) =>
                commit("Plan simulado", (s) =>
                  s.loans.push({
                    ...r,
                    rows: plan(
                      r.Precio,
                      r.Inicial,
                      r.Tasa,
                      r.Plazo,
                      r.Frecuencia,
                      r.Cargos,
                    ),
                    payments: [],
                  }),
                )
              }
            />
          </>,
        )}
        {d.loans.map((l, i) => (
          <div key={i}>
            {panel(
              l.Cliente + " · " + l.Frecuencia,
              <>
                <p>
                  Capital {fmt(l.Precio - l.Inicial)} · Interés{" "}
                  {fmt(sum<Row>(l.rows, (r) => r.Interés))} · Total con inicial{" "}
                  {fmt(l.Inicial + sum<Row>(l.rows, (r) => r.Cuota))} ·
                  Pendiente {fmt(sum<Row>(l.rows, (r) => r.Cuota - r.Pagado))}
                </p>
                <Table data={l.rows} />
                <button
                  onClick={() => {
                    const v = prompt("Pago parcial o total");
                    if (v)
                      commit("Abono simulado", (s) =>
                        payLoan(s.loans[i], round(+v)),
                      );
                  }}
                >
                  Abonar
                </button>
              </>,
            )}
          </div>
        ))}
      </>
    );
  if (page === 32)
    return (
      <>
        {modal}
        {panel(
          "Cotización · " + wh,
          <>
            {selector}
            {p && (
              <div className="row">
                <img width="100" src={p.extra.Imagen || undefined} alt="" />
                {p.name} · {fmt(p.price)}
              </div>
            )}
            <Form
              fields={{
                Cliente: "text",
                Cantidad: "int",
                Descuento: "number",
                Impuesto: "number",
                Entrega: "number",
                Instalación: "number",
                Vigencia: "date",
              }}
              initial={{
                Cantidad: 1,
                Descuento: 0,
                Impuesto: 0,
                Entrega: 0,
                Instalación: 0,
                Vigencia: day(15),
              }}
              submit={(r) =>
                commit("Cotización creada", (s) => {
                  check(
                    p &&
                      r.Descuento <= p.price * r.Cantidad &&
                      r.Impuesto <= 100 &&
                      r.Vigencia >= day(),
                    "Verifica producto, vigencia y descuento",
                  );
                  const net = p.price * r.Cantidad - r.Descuento;
                  s.quotes.push({
                    ...r,
                    sku,
                    wh,
                    n: r.Cantidad,
                    price: p.price,
                    total: round(
                      net * (1 + r.Impuesto / 100) + r.Entrega + r.Instalación,
                    ),
                    status: "Borrador",
                  });
                })
              }
            />
          </>,
        )}
        {d.quotes.map((r, i) => {
          const x = d.products.find((x) => x.sku === r.sku)!;
          return (
            <div key={i}>
              {panel(
                r.Cliente + " · " + r.sku + " · " + r.status,
                <div className="bar">
                  <b>{fmt(r.total)}</b>
                  <button
                    onClick={() =>
                      open({
                        title: "Cotización",
                        img: x?.extra.Imagen,
                        Producto: x?.name,
                        ...r,
                      })
                    }
                  >
                    Imprimir
                  </button>
                  {r.status === "Borrador" && (
                    <button
                      onClick={() =>
                        commit("Cotización aprobada", (s) => {
                          s.quotes[i].status = "Aprobada";
                        })
                      }
                    >
                      Aprobar
                    </button>
                  )}
                  {r.status === "Aprobada" && (
                    <button
                      onClick={() =>
                        commit("Reserva confirmada", (s) => {
                          check(
                            x &&
                              r.Vigencia >= day() &&
                              available(s, x, r.wh) >= r.n,
                            "Comprueba existencia y vigencia",
                          );
                          s.quotes[i].status = "Reservada";
                        })
                      }
                    >
                      Reservar
                    </button>
                  )}
                  {["Aprobada", "Reservada"].includes(r.status) && (
                    <>
                      <button
                        onClick={() => {
                          const codes = controlled(x)
                            ? prompt("Series separadas por coma")
                                ?.split(",")
                                .map((t) => t.trim().toUpperCase())
                            : [];
                          if (
                            !codes ||
                            !confirm("¿Registrar venta cobrada en efectivo?")
                          )
                            return;
                          commit(
                            "Cotización convertida",
                            (s) => {
                              check(
                                r.Vigencia >= day() &&
                                  (!controlled(x) || codes.length === r.n),
                                "Verifica series y vigencia",
                              );
                              s.quotes[i].status = "Vendida";
                              const cart = controlled(x)
                                ? codes.map((serial, j) => ({
                                    sku: r.sku,
                                    serial,
                                    n: 1,
                                    discount: 0,
                                    unitPrice:
                                      j === 0
                                        ? round(
                                            r.total -
                                              round(r.total / r.n) * (r.n - 1),
                                          )
                                        : round(r.total / r.n),
                                  }))
                                : [
                                    {
                                      sku: r.sku,
                                      n: r.n,
                                      discount: 0,
                                      unitPrice: r.total / r.n,
                                    },
                                  ];
                              sell(
                                s,
                                cart,
                                r.wh,
                                r.Cliente,
                                "Efectivo",
                                0,
                                user,
                              );
                              if (r.Entrega || r.Instalación)
                                s.deliveries.push({
                                  Factura: s.docs.at(-1)!.number,
                                  Cliente: r.Cliente,
                                  Productos: r.sku,
                                  Instalación: r.Instalación ? "Sí" : "No",
                                  Estado: "Pendiente",
                                  Sucursal: r.wh,
                                });
                            },
                            () => go(4),
                          );
                        }}
                      >
                        Convertir a venta
                      </button>
                      <button
                        onClick={() =>
                          confirm("¿Cancelar y liberar la reserva?") &&
                          commit("Cotización cancelada", (s) => {
                            s.quotes[i].status = "Cancelada";
                          })
                        }
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                </div>,
              )}
            </div>
          );
        })}
      </>
    );
  return null;
}
export function Matrix({ d, wh }: { d: State; wh: string }) {
  return panel(
    "Matriz de inventario · unidades físicas",
    <Table
      data={d.products.map((p) => ({
        SKU: p.sku,
        Producto: p.name,
        ...Object.fromEntries(d.warehouses.map((w) => [w, p.stock[w] || 0])),
        ["Disponible · " + wh]: available(d, p, wh),
        Reservadas: sum(
          d.quotes.filter(
            (q) => q.sku === p.sku && q.wh === wh && q.status === "Reservada",
          ),
          (q) => q.n,
        ),
        Tránsito: sum(
          d.transfers.filter(
            (t) => t.to === wh && t.sku === p.sku && t.status === "En tránsito",
          ),
          (t) => t.n,
        ),
        Dañadas: d.serials.filter(
          (a) => a.sku === p.sku && a.wh === wh && a.status === "Dañada",
        ).length,
        Taller: d.services.filter(
          (a) =>
            a.SKU === p.sku && a.Sucursal === wh && a.Estado !== "Entregado",
        ).length,
      }))}
    />,
  );
}
