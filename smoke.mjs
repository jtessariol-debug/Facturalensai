import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3092", "-H", "127.0.0.1"],
  { windowsHide: true, stdio: "inherit" },
);
let browser;
try {
  browser = await chromium.launch({ channel: "msedge" });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  });
  page.setDefaultTimeout(16000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  const click = (t) => page.getByText(t, { exact: true }).first().click();
  await new Promise((r) => setTimeout(r, 1600));
  const base = "http://127.0.0.1:3092/";
  if(!process.argv.includes("--retail")){await page.goto(base);
  await page.waitForSelector(".stats");
  await page.waitForTimeout(1400);
  await page.screenshot({ path: "node_modules/dashboard.png" });
  await click("Escanear factura");
  await click("Cargar factura de ejemplo");
  for (const sku of ["NH-001", "NH-002", "NH-003", "NH-004", "NH-005"])
    assert.equal(await page.locator("fieldset select").nth(Number(sku.slice(-1))-1).inputValue(), sku);
  const firstProduct = page.locator("fieldset select").first();
  await firstProduct.selectOption("");
  assert.ok(await page.getByRole("button",{name:"Confirmar compra"}).isDisabled());
  await click("Aceptar todas las coincidencias exactas");
  assert.equal(await firstProduct.inputValue(),"NH-001");
  await click("Confirmar compra");
  await page.getByText("FAC-DEMO-2026-001", { exact: true }).waitFor();
  await page.reload();
  await page.getByText("FAC-DEMO-2026-001", { exact: true }).waitFor();
  await click("Escanear factura");
  await click("Cargar factura de ejemplo");
  await page.getByText(/Factura duplicada/).waitFor();
  await click("Nueva venta");
  await page.locator(".tiles button").first().click();
  await page
    .locator("select[aria-label=Serie]")
    .first()
    .selectOption({ index: 1 });
  await click("Confirmar venta");
  await page.getByText(/Venta registrada/).waitFor();
  await click("Cerrar");
  await page.goto(base + "rentabilidad");
  await page.getByText("Beneficio bruto", { exact: true }).waitFor();
  console.log("Compra, persistencia, duplicado, venta y análisis OK");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of "dashboard notificaciones asistente pos ventas compras escanear facturas productos existencias movimientos categorias almacenes alertas demanda clientes proveedores cobrar pagar gastos caja rentabilidad reportes negocio usuarios configuracion historial investigacion arquitectura viabilidad impacto presentacion cotizaciones transferencias series garantias taller entregas financiamiento relaciones".split(
    " ",
  )) {
    await page.goto(base + route);
    await page.waitForSelector("main>header h1");
    assert.ok(
      await page.locator("main").evaluate((m) => m.children.length > 1),
      route,
    );
    assert.ok(
      await page.evaluate(() => document.body.scrollWidth <= 390),
      "Desborde " + route,
    );
    if (route === "investigacion") {
      await page.waitForTimeout(400);
      const pdf = await page.pdf({
        preferCSSPageSize: true,
        path: "node_modules/academico.pdf",
      });
      console.log(
        "Páginas",
        pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length,
      );
    }
  }
  console.log("40 rutas verificadas");
  } await page.setViewportSize({width:390,height:844});await page.goto(base + "transferencias");
  await page.waitForSelector("form");
  await page.fill('[name="Cantidad"]', "1");
  await page.locator("label").filter({hasText:"Producto"}).locator("select").first().selectOption("NH-020");
  await click("Guardar");
  for (const t of ["Solicitar", "Aprobar", "Despachar", "Recibir"])
    await click(t);
  await page.getByText("Recibida", { exact: true }).waitFor();
  await page.goto(base + "financiamiento");
  await page.fill("[name=Cliente]", "Prueba");
  await click("Calcular y guardar ejemplo");
  await page.getByText("Abonar", { exact: true }).waitFor();
  console.log("Traslado y financiamiento OK");

  await page.goto(base + "escanear");
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles("public/factura-demo.pdf");
  await page.waitForSelector("iframe");
  page.once("dialog", dialog => dialog.accept());
  await page.route("**/api/ai", async route => {
    const headers = route.request().headers();
    assert.equal(headers["x-lens-demo"], "invoice");
    assert.equal(headers.authorization, undefined);
    await route.fulfill({json:{supplier:"Proveedor de prueba", number:"AI-001", lines:[{name:"Monitor", count:"2", price:"100"}]}});
  });
  await click("Extraer con IA");
  await page.locator('input[value="Monitor"]').waitFor();
  await page.getByLabel("Número de factura").fill("AI-002");
  await page.unroute("**/api/ai");
  await click("Guardar borrador");
  await page.getByText(/Borrador guardado/).waitFor();
  await page.locator(".top select").selectOption("local");
  await page.getByText(/Guardado en este navegador/).waitFor();
  assert.equal(await page.locator("iframe").count(), 0);
  await page.goto(base + "existencias");
  await page.getByText(/Sin registros en esta selección/).waitFor();
  console.log("PDF, borrador y cambio de espacio OK");
  assert.deepEqual(errors, []);
} finally {
  server.kill();
  await browser?.close();
}
