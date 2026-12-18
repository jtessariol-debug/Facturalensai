import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch({ channel: "msedge" });
try {
  mkdirSync("public", { recursive: true });
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html lang="es"><meta charset="utf-8"><style>
body{font:13px Arial;color:#0f172a;padding:48px}header{display:flex;justify-content:space-between;border-bottom:3px solid #2563eb;padding-bottom:30px;margin-bottom:45px}b{color:#2563eb}h1{letter-spacing:-1px}h2{margin:0 0 10px}table{border-collapse:collapse;width:100%;margin:36px 0}td,th{padding:12px 5px;border-bottom:1px solid #e2e8f0;text-align:right}td:first-child,th:first-child{text-align:left}th{background:#eff6ff}section{text-align:right}footer{margin-top:160px;color:#64748b;font-size:13px}</style>
<header><div><b>DOCUMENTO SIMULADO</b><h1>Distribuidora ElectroCaribe</h1>Proveedor ficticio</div><div><h2>Factura FAC-DEMO-2026-001</h2>Emisión: 2026-01-15<br>Moneda: DOP<br>Condiciones: Crédito 30 días</div></header>
Cliente<br><h2>NovaHogar</h2>
<table><tr><th>Descripción</th><th>SKU</th><th>Unidad</th><th>Cantidad</th><th>Precio</th><th>Importe</th></tr>
<tr><td>Samsung Smart TV 55″ NH100</td><td>NH-001</td><td>ud</td><td>10</td><td>24,000</td><td>240,000</td></tr>
<tr><td>Nevera LG 22 pies NH101</td><td>NH-002</td><td>ud</td><td>5</td><td>48,000</td><td>240,000</td></tr>
<tr><td>Lavadora Whirlpool 18 kg NH102</td><td>NH-003</td><td>ud</td><td>8</td><td>21,000</td><td>168,000</td></tr>
<tr><td>Aire inverter ClimaSol 12,000 BTU NH103</td><td>NH-004</td><td>ud</td><td>12</td><td>19,500</td><td>234,000</td></tr>
<tr><td>Microondas Brisa NH104</td><td>NH-005</td><td>ud</td><td>6</td><td>6,500</td><td>39,000</td></tr></table>
<section>Subtotal RD$ 921,000.00<p>ITBIS ilustrativo (18 %) RD$ 165,780.00</p><h2>Total RD$ 1,086,780.00</h2></section>
<footer><b>DEMOSTRACIÓN — SIN VALIDEZ FISCAL</b><br>Ejemplo académico de FacturaLens AI. Sin validez comercial ni fiscal.</footer></html>`);
  await page.pdf({
    path: "public/factura-demo.pdf",
    format: "A4",
    printBackground: true,
  });
} finally {
  await browser.close();
}
