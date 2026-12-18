import { useState, useEffect } from "react";
import Papa from "papaparse";
import { State, Row, round, day, check } from "./core";
import { Form } from "./forms";
import { Plot, Table, panel } from "./erp";
const slides = [
  [
    "Problema y contexto dominicano",
    45,
    "Una venta se registra hoy, la compra se anota mañana. ¿Cuántas unidades quedan realmente?",
    "Explica el recorrido de una factura en un comercio pequeño y el riesgo de perder el documento.",
  ],
  [
    "Evidencia y público objetivo",
    45,
    "Propietarios, cajeros, encargados de almacén y contadores necesitan un historial compartido.",
    "Distingue la hipótesis de los hallazgos. Presenta únicamente encuestas específicas importadas con autorización.",
  ],
  [
    "Cómo funciona la IA",
    60,
    "Imagen o PDF → extracción estructurada → validación → decisión humana → transacción.",
    "Muestra un campo ausente. Explica por qué el modelo no debe escribir en el inventario.",
  ],
  [
    "Demostración en vivo",
    90,
    "NovaHogar · 41 unidades · RD$1,086,780 con ITBIS ilustrativo.",
    "Abre el ejemplo, vincula las cinco referencias y confirma. Comprueba existencias, registra una venta y consulta el beneficio.",
  ],
  [
    "Viabilidad y ética",
    35,
    "El costo depende de las páginas procesadas y del tiempo de revisión.",
    "Explica la alternativa manual, el consentimiento, el control de acceso y el riesgo de errores.",
  ],
  [
    "Impacto y próximos pasos",
    25,
    "Piloto propuesto con ocho negocios durante quince días.",
    "Cierra con las metas, la incertidumbre y el diseño de validación para Capstone.",
  ],
] as const;
const measures = [
  "Tiempo por factura (min)",
  "Errores (%)",
  "Discrepancias (%)",
  "Exactitud (%)",
  "Satisfacción (%)",
];
export function Academy({
  d,
  page,
  commit,
  go,
  demo,
}: {
  d: State;
  page: number;
  commit: (name: string, fn: (s: State) => void) => void;
  go: (i: number) => void;
  demo: boolean;
}) {
  const [slide, index] = useState(0),
    [time, tick] = useState(0),
    [run, start] = useState(false);
  const change = (n: number) => {
    index(Math.max(0, Math.min(5, n)));
    tick(0);
  };
  useEffect(() => {
    if (page !== 31) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") change(slide + 1);
      if (e.key === "ArrowLeft") change(slide - 1);
    };
    window.addEventListener("keydown", key);
    const timer = setInterval(() => {
      if (run) tick((t) => t + 1);
    }, 1000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", key);
    };
  }, [page, slide, run]);
  if (page === 31) {
    const [title, seconds, body, notes] = slides[slide];
    return (
      <>
        <section className="hero slide">
          <small>
            FACTURALENS AI · {slide + 1} / 6 · {seconds} s
          </small>
          <h1>{title}</h1>
          <h2>{body}</h2>
          {slide === 3 && (
            <button
              onClick={() => window.open("/escanear", "_blank", "noopener")}
            >
              Abrir demostración en otra pestaña
            </button>
          )}
        </section>
        <div className="bar">
          <button disabled={!slide} onClick={() => change(slide - 1)}>
            ← Anterior
          </button>
          <button onClick={() => start(!run)}>
            {run ? "Pausar" : "Iniciar"} · {time} / {seconds} s
          </button>
          <button disabled={slide === 5} onClick={() => change(slide + 1)}>
            Siguiente →
          </button>
        </div>
        {panel("Notas del presentador", <p>{notes}</p>)}
      </>
    );
  }
  const pairs = [...new Set(d.pilot.map((r) => r.Código))]
    .map((code) =>
      ["Inicial", "Final"].map((phase) =>
        d.pilot.find((r) => r.Código === code && r.Etapa === phase),
      ),
    )
    .filter((a) => a.every(Boolean)) as Row[][];
  const mean = (i: number, k: number) => {
    const a = pairs.map((r) => r[k][measures[i]]).filter(Number.isFinite);
    return a.length ? round(a.reduce((s, x) => s + x, 0) / a.length) : null;
  };
  const results = measures.map((Indicador, i) => {
    const Inicial = mean(i, 0),
      Final = mean(i, 1);
    return {
      Indicador,
      Inicial: Inicial ?? "Pendiente",
      Final: Final ?? "Pendiente",
      Meta: ["−70 %", "−50 %", "−30 %", "95 %", "90 %"][i],
      Resultado:
        Final == null
          ? "Pendiente"
          : i >= 3
            ? Final + " %"
            : Inicial
              ? round((Final / Inicial - 1) * 100) + " %"
              : "Sin base",
    };
  });
  if (page === 30)
    return (
      <>
        {panel(
          "Piloto propuesto · 8 negocios · 15 días",
          <>
            <p>
              {demo
                ? "Entorno simulado. Usa un espacio independiente para resultados reales."
                : ""}{" "}
              Promedios por negocio con evaluaciones emparejadas. Registra
              minutos totales / facturas procesadas, campos con error /
              digitados y referencias discrepantes / contadas, estos últimos en
              porcentaje. Compara la extracción original con una transcripción
              humana antes de corregir. Satisfacción = respuestas 4 o 5 sobre
              respuestas válidas de 1 a 5.
            </p>
            <Form
              fields={{
                Código: "text",
                Etapa: ["Inicial", "Final"],
                Fecha: "date",
                [measures[0]]: "number",
                [measures[1]]: "number",
                [measures[2]]: "number",
                "Campos correctos": "number",
                "Campos revisados": "int",
                "Respuestas 4 o 5": "number",
                "Respuestas válidas": "int",
              }}
              initial={{ Fecha: day() }}
              submit={(r) =>
                commit("Evaluación guardada", (s) => {
                  check(
                    !s.pilot.some(
                      (a) => a.Código === r.Código && a.Etapa === r.Etapa,
                    ) &&
                      new Set([...s.pilot.map((a) => a.Código), r.Código])
                        .size <= 8,
                    "Código o fase duplicados, o piloto completo",
                  );
                  check(
                    r[measures[1]] <= 100 &&
                      r[measures[2]] <= 100 &&
                      Number.isInteger(r["Campos correctos"]) &&
                      Number.isInteger(r["Respuestas 4 o 5"]) &&
                      r["Campos correctos"] <= r["Campos revisados"] &&
                      r["Respuestas 4 o 5"] <= r["Respuestas válidas"],
                    "Revisa los denominadores",
                  );
                  s.pilot.push({
                    ...r,
                    [measures[3]]: round(
                      (100 * r["Campos correctos"]) / r["Campos revisados"],
                    ),
                    [measures[4]]: round(
                      (100 * r["Respuestas 4 o 5"]) / r["Respuestas válidas"],
                    ),
                  });
                })
              }
            />
          </>,
        )}
        {panel(
          "Metas propuestas y observaciones",
          <>
            <Table data={results} />
            {!!pairs.length && (
              <Plot
                bar
                rows={results.map((r) => ({ ...r, label: r.Indicador }))}
                keys={["Inicial", "Final"]}
              />
            )}
            <p>
              La muestra pequeña, el aprendizaje y los cambios en el volumen de
              trabajo limitan la generalización. Una comparación antes-después
              sin control no demuestra causalidad.
            </p>
          </>,
        )}
        {panel(
          "Registros",
          <Table
            data={d.pilot.map((r, i) => ({
              ...r,
              Acción: (
                <button
                  onClick={() =>
                    confirm("¿Eliminar evaluación?") &&
                    commit("Evaluación eliminada", (s) => s.pilot.splice(i, 1))
                  }
                >
                  Eliminar
                </button>
              ),
            }))}
          />,
        )}
      </>
    );
  const document = (
    <div className="academic">
      <section className="panel">
        <small>FACTURALENS AI · PROYECTO DE INTELIGENCIA ARTIFICIAL</small>
        <h1>Tu negocio organizado con una sola fotografía.</h1>
        <h2>1. Resumen ejecutivo</h2>
        <p>
          FacturaLens AI propone conectar la factura del proveedor con el
          inventario y el punto de venta. El caso de uso es una tienda
          dominicana que recibe mercancía y necesita saber qué llegó, cuánto
          costó y qué queda disponible. La solución convierte una imagen en un
          borrador editable. Una persona responsable revisa las coincidencias y
          los importes antes de modificar el registro.
        </p>
        <p>
          La propuesta combina interpretación multimodal, reglas matemáticas y
          una estimación de demanda. Su utilidad se medirá por el tiempo neto
          ahorrado después de revisar, la calidad del registro y la
          satisfacción. NovaHogar utiliza datos sintéticos para probar el flujo.
          Estos datos no son evidencia de impacto.
        </p>
        <h2>2. Definición del problema · 25 %</h2>
        <p>
          En un negocio que usa cuadernos y hojas separadas, el nombre del
          artículo en la factura puede diferir del que utiliza la caja. Una
          referencia registrada dos veces aparenta existencias inexistentes. Un
          descuento omitido altera el costo promedio y el margen observado. La
          pérdida de un documento también dificulta verificar las cuentas del
          proveedor.
        </p>
        <p>
          El propietario necesita decidir qué comprar. La persona que recibe
          mercancía debe identificar cada variante. Caja requiere precios y
          unidades disponibles. Contabilidad necesita distinguir compras,
          gastos, cobros y obligaciones. El diseño debe contemplar estos
          intereses y admitir fotografías tomadas desde un teléfono.
        </p>
        <h2>Pregunta de investigación</h2>
        <p>
          ¿Cómo puede la inteligencia artificial automatizar los procesos
          administrativos, mejorar el control de inventario y facilitar la toma
          de decisiones en los pequeños negocios de República Dominicana?
        </p>
      </section>
      <section className="panel">
        <h2>3. Solución propuesta · Aplicación de IA · 25 %</h2>
        <p>
          El objetivo general es reducir el trabajo administrativo conservando
          la trazabilidad de los registros. Los objetivos específicos son
          digitalizar documentos con campos verificables, relacionar variantes
          sin duplicarlas, registrar movimientos y ofrecer señales de reposición
          que puedan contrastarse con ventas posteriores.
        </p>
        <h2>Adquisición y revisión</h2>
        <p>
          El usuario aporta una foto o un PDF autorizado. El servidor comprueba
          tipo y tamaño. Un modelo multimodal interpreta texto y distribución
          visual y devuelve un objeto con cabecera, identificadores, fechas,
          moneda, líneas e impuestos. Zod valida su estructura. Los campos
          ausentes deben quedar vacíos. La validación estructural por sí sola no
          garantiza exactitud.
        </p>
        <p>
          El catálogo contiene SKU, códigos, nombres, variantes y alias de
          proveedor. Se priorizan identificadores y después similitud textual.
          El operador puede rechazar la sugerencia. El motor compara cantidades
          por precio menos descuentos con subtotal e impuestos. La confirmación
          guarda un único cambio y protege contra reintentos.
        </p>
        <h2>Registro y decisiones</h2>
        <p>
          El promedio ponderado incorpora cada entrada al costo existente. Al
          vender se congela el costo correspondiente. Caja registra pagos
          separados del ingreso. El asesor utiliza resultados calculados y las
          sugerencias requieren intervención humana. La previsión compara un
          promedio de siete días y una regresión temporal con evaluación
          cronológica. Los días sin existencias pueden ocultar demanda y sesgar
          el modelo.
        </p>
        <h2>Herramientas y datos</h2>
        <p>
          Next.js y React presentan los documentos. IndexedDB permite practicar
          sin conexión a servicios externos. Supabase aporta autenticación,
          PostgreSQL y almacenamiento privado. El SDK de OpenAI opera en el
          servidor. Se necesitan documentos autorizados, un catálogo depurado,
          conteos físicos, ventas fechadas y plazos de entrega.
        </p>
      </section>
      <section className="panel">
        <h2>4. Viabilidad inicial · 25 %</h2>
        <p>
          Un piloto puede comenzar con teléfonos existentes y una selección
          limitada de proveedores. Se debe medir el tiempo de captura,
          corrección y resolución de duplicados, incluyendo facturas rechazadas.
          La alternativa manual permite continuar si falla el servicio. Para
          evaluar el costo mensual se sumarán procesamiento por documento,
          almacenamiento, alojamiento y soporte. El beneficio estimado será el
          tiempo ahorrado multiplicado por el costo horario, descontando
          capacitación y revisión.
        </p>
        <h2>Ética y límites</h2>
        <p>
          El negocio debe autorizar el envío de documentos. Se recomienda
          ocultar datos personales irrelevantes, restringir el acceso y acordar
          un plazo de eliminación. Los errores deben poder rastrearse. Un recibo
          interno no sustituye un comprobante fiscal. Se deben revisar
          resultados por formato, proveedor, iluminación y calidad de imagen
          para detectar errores sistemáticos.
        </p>
        <h2>5. Próximos pasos y Capstone</h2>
        <p>
          Proponer ocho negocios durante quince días. Definir un conjunto de
          facturas con transcripciones independientes y comparar el mismo tipo
          de tarea antes y después. Medir tiempo por factura, errores,
          discrepancias, exactitud y satisfacción. El tamaño de muestra y la
          falta de control impiden atribuir causalidad.
        </p>
        <p>
          En Capstone se propone validar documentos más variados, registrar
          promociones y agotamientos, ensayar controles de acceso multiusuario y
          evaluar el costo por factura correcta. La decisión de ampliar el
          piloto dependerá de resultados observados.
        </p>
        <h2>Comunicación · 25 %</h2>
        <p>
          La exposición de cinco minutos recorre el problema, la evidencia
          disponible, la arquitectura, una operación completa, la viabilidad y
          los indicadores. Separar resultados de prueba, hipótesis y metas
          propuestas permite comunicar la incertidumbre.
        </p>
      </section>
    </div>
  );
  return (
    <>
      <div className="bar">
        <button onClick={() => window.print()}>
          Imprimir documento académico
        </button>
        <button onClick={() => go(31)}>Exponer en 5 minutos</button>
      </div>
      {page === 28 &&
        panel(
          "Arquitectura",
          <h2>
            Documento → OpenAI → Zod → conciliación → revisión humana →
            inventario → análisis
          </h2>,
        )}
      {page === 29 && panel("Estimación mensual", <Budget />)}
      {page === 27 &&
        panel(
          "Google Forms · " + d.survey.length + " respuestas",
          <>
            <p>
              Solo CSV de esta investigación. Elimina identificadores personales
              antes de importar.
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file)
                  Papa.parse<Row>(file, {
                    header: true,
                    skipEmptyLines: true,
                    complete: ({ data, errors }) => {
                      if (errors.length) return alert("CSV inválido");
                      if (
                        confirm(
                          "¿Confirmas que estas respuestas corresponden exclusivamente a FacturaLens y autorizas reemplazar las anteriores?",
                        )
                      )
                        commit("Encuesta importada", (s) => {
                          s.survey = data;
                        });
                    },
                  });
              }}
            />
            <Table data={d.survey} />
          </>,
        )}
      {document}
    </>
  );
}
function Budget() {
  const [a, set] = useState([0, 0, 0, 0, 0]);
  return (
    <>
      <div className="grid2">
        {[
          "Facturas",
          "Costo IA por factura",
          "Gastos fijos",
          "Minutos ahorrados por factura",
          "Costo horario",
        ].map((t, i) => (
          <label key={i}>
            {t}
            <input
              type="number"
              min={0}
              value={a[i]}
              onChange={(e) =>
                set(
                  a.map((n, j) => (j === i ? Math.max(0, +e.target.value) : n)),
                )
              }
            />
          </label>
        ))}
      </div>
      <p>
        Beneficio estimado RD${" "}
        {round((a[0] * a[3] * a[4]) / 60 - a[0] * a[1] - a[2])}
      </p>
    </>
  );
}
