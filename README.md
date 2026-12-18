# FacturaLens AI

**Tu negocio organizado con una sola fotografía.** ERP experimental para comercios de República Dominicana. Proyecto independiente de Costea. Esta carpeta es la raíz de la aplicación.

## Abrir la demostración

En Windows ejecuta **iniciar.cmd** y abre [FacturaLens](http://127.0.0.1:3001). El lanzador reconoce el Node portátil del directorio superior. Usa siempre el mismo origen para conservar la base local. Entra directamente a NovaHogar. El selector superior permite abrir otro espacio local en blanco. No uses datos sensibles en un equipo compartido.

1. En Configuración puedes reiniciar los registros simulados. El ejemplo de NovaHogar genera 126 referencias, cinco proveedores, cuatro clientes, compras anteriores al período, gastos y 365 días de ventas sintéticas relativas a la fecha inicial. No son resultados de investigación.
2. En Escanear factura pulsa **Cargar factura de ejemplo**. La información está precargada y funciona sin claves. Las cinco líneas de ElectroCaribe suman 41 unidades y RD$921,000. El impuesto ilustrativo de RD$165,780 lleva el total a RD$1,086,780.
3. Verifica proveedor y totales. Los SKU NH-001 a NH-005 se vinculan automáticamente. Aceptar todas las coincidencias exactas completa los SKU y códigos de barras únicos pendientes sin reemplazar tus selecciones. Revisa los artículos resaltados, elige una sugerencia o pulsa Crear producto nuevo e indica SKU y precio de venta. Pulsa Confirmar compra. El costo promedio y las existencias se actualizan juntos. Repetir el ejemplo bloquea el documento duplicado. Para una compra manual indica subtotal y total explícitos, cantidades enteras y SKU único por referencia nueva.
4. Abre Existencias y Movimientos. En Punto de venta elige el televisor NH-001, una serie disponible FAC001 y el cliente. Confirma y abre el recibo imprimible. Consulta Rentabilidad y Predicción de demanda.
5. Para practicar con un archivo usa [el PDF simulado](public/factura-demo.pdf). Es el mismo número de factura. Cargar un PDF no implica extracción automática hasta pulsar Extraer con IA y autorizar el envío. Guarda el borrador antes de navegar a otra vista. Facturas conserva los borradores guardados.
6. Investigación imprime el documento en A4. Presentación usa las flechas izquierda y derecha y un temporizador por sección. La exposición dura cinco minutos. La operación se abre en otra pestaña. Recarga la pestaña original para sincronizar cambios.

## NovaHogar · Tecnología y confort para tu hogar

El tablero consolida las sucursales de Santo Domingo, Santiago y La Romana y el almacén central. El selector lateral cambia el alcance. Al operar se requiere una ubicación concreta. Las opciones del ERP anterior siguen en Más herramientas. La base IndexedDB usa una clave nueva para NovaHogar y conserva los registros anteriores sin mezclarlos. Las ilustraciones SVG locales son representaciones genéricas creadas con catalog.mjs. Las marcas, condiciones, vendedores y valores solo se usan como ejemplos.

- Revisa Almacenes para comparar el físico en cuatro ubicaciones y el detalle del almacén operativo. Una compra sin series se contabiliza físicamente, pero las unidades quedan pendientes hasta asignarlas en Números de serie. El PDF de práctica no trae series. La alternativa precargada sí las incluye para la exposición.
- En Transferencias solicita, aprueba, despacha y recibe la mercancía. Puedes cancelar antes del despacho. El stock en tránsito conserva su valor consolidado. Las reservas comerciales se apartan por cantidad, sin fijar serie hasta vender. Los daños de productos serializados pueden gestionarse desde su estado de serie.
- Las garantías son internas. El taller usa fotografías locales de hasta 500 KB y diagnóstico ingresado por una persona. Entregas e instalaciones ofrece agenda por fecha sin GPS. La cámara de códigos requiere un navegador con BarcodeDetector, permisos y contexto seguro. Como alternativa usa teclado o lector USB.
- El financiamiento es una simulación independiente con tasa nominal anual dividida entre 12, 24 o 52 períodos. Los cargos se incluyen en la primera cuota. Se amortiza a cuota constante ajustando la última por redondeo. Los abonos recorren las cuotas pendientes en orden. No se consultan burós, no se aprueban créditos ni se almacenan datos bancarios.
- Las cotizaciones se generan por referencia y admiten múltiples unidades. La conversión registra efectivo e incluye los cargos e impuestos ingresados en el total de venta. El reporte de comisiones usa un supuesto ilustrativo del 1 % sobre ventas netas de devoluciones. Los descuentos se autorizan por confirmación del operador. La devolución integral requiere una venta saldada y registra el reembolso. Las devoluciones parciales, el despacho de lotes y la liquidación fiscal quedan fuera del alcance.
- Para la exposición usa el recorrido del dashboard y la vista /presentacion. Reinicia solo los registros simulados desde Configuración antes de repetir la misma factura. El documento académico se encuentra en /proyecto-academico.pdf. La prueba no aporta evidencia empírica sobre los objetivos del piloto.

## Instalación y pruebas

Clona el repositorio y entra en su raíz. Para la demostración no necesitas configurar servicios externos.

    git clone https://github.com/jtessariol-debug/Facturalensai.git
    cd Facturalensai
    npm ci
    npm run dev

Abre http://localhost:3001/dashboard?novahogar. Para activar las integraciones en PowerShell ejecuta `Copy-Item .env.example .env.local` en una copia nueva, completa los valores privados y reinicia Next.js. Mantén el archivo local fuera de Git.

El entorno probado usa Node 22.22, npm 10 y Microsoft Edge para las pruebas del navegador.

Para verificar producción detén el servidor de desarrollo y ejecuta

    npm test
    npx tsc --noEmit
    npm run build
    node example.mjs
    node smoke.mjs
    npm start

Vitest ejecuta pruebas financieras, de inventario y pronóstico. PGlite ejecuta la migración principal con identidades simuladas y comprueba aislamiento, conflicto de revisión y reversión. Playwright Core abre Microsoft Edge con un perfil temporal y un servidor en el puerto 3092. No usa la base local del navegador personal. El archivo example.mjs genera el PDF de práctica.

## Arquitectura

- App Router de Next.js, TypeScript estricto y React. app/erp.tsx coordina vistas, tablas TanStack, Recharts y Framer Motion. Tailwind, Geist, Lucide y botón de patrón shadcn/ui con Radix y CVA. React Hook Form gestiona formularios de registro.
- app/scanner.tsx gestiona captura, visor, revisión y autorización de vínculos. Los PDF se muestran con el visor nativo y se envían al modelo como archivo completo. La navegación depende del navegador. Máximo 4 MB. Se valida firma y tipo. SHA-256 identifica archivos repetidos.
- app/core.ts ejecuta los cambios sobre una copia. El único guardado se realiza al finalizar la validación. Un error descarta la copia completa. Los borradores y archivos se guardan por separado de la contabilización. El almacén predeterminado es Principal. Las variantes se modelan como SKU independientes. El catálogo admite CSV con encabezados SKU, Nombre, Precio, Código y Categoría. Usa el exportado como plantilla.
- app/store.ts separa IndexedDB por negocio y comprueba la revisión en una transacción de lectura y escritura. El modo conectado usa la función PostgreSQL lens_commit, con bloqueo por propietario, revisión optimista, registro histórico y comprobación del saldo contra movimientos. Las proyecciones consultables están en el esquema lens. Los datos operativos se mantienen como documento versionado y registros JSONB con vistas relacionales. Alertas y predicciones se calculan al consultar.
- app/analysis.ts implementa alertas y pronósticos. app/academy.tsx mantiene las mediciones, la importación CSV, el análisis de viabilidad y las diapositivas. Las respuestas de encuestas deben estar anonimizadas y pertenecer al problema de FacturaLens.

## Configuración opcional

Copia .env.example a .env.local, completa únicamente las variables necesarias y vuelve a compilar. No subas secretos al repositorio.

| Variable | Función |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | URL de un proyecto Supabase propio |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Clave pública de cliente con RLS |
| OPENAI_API_KEY | Secreto de servidor para extracción y asesor |
| OPENAI_MODEL | Modelo compatible con imágenes, PDF y salida estructurada, por defecto gpt-4.1-mini |
| OPENAI_EMBEDDING_MODEL | Modelo opcional de similitud semántica para catálogos autenticados |
| LENS_LOCAL_AI | true únicamente en desarrollo privado de bucle local. Mantén false en producción |

### Demo universitaria

Comparte la raíz del sitio o /escanear?novahogar. La demo guarda las compras y los archivos en IndexedDB del navegador. No necesita Supabase. El botón Extraer con IA envía solo el documento al servidor y a OpenAI con store desactivado. Revisa y corrige los campos antes de confirmar la compra. Sin clave o sin cuota usa Cargar factura de ejemplo.

Se admite un PDF, JPG, PNG o WebP de hasta 4 MB. Se permiten cuatro intentos por minuto por IP en Vercel (compartidos fuera de Vercel) y 30 intentos totales en 24 horas desde el primero. LENS_DEMO_DAILY_LIMIT cambia este último límite y 0 desactiva la extracción pública. Cada intento admite una llamada sin reintentos y hasta 4096 tokens de salida. El coste de entrada varía con el documento.

Para compartir límites entre instancias en Vercel configura UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN como secretos del servidor en una base de cuotas independiente. Solo se guardan contadores con caducidad y claves con hash de IP. Si falla Redis se bloquea la extracción. Sin ambas variables los contadores residen en memoria por proceso y se reinician al reiniciarlo. Usa una clave de proyecto dedicada a la demo y supervisa su consumo. Tras cambiar variables vuelve a desplegar.

En Supabase nuevo ejecuta supabase/migrations/001_erp.sql y después 002_storage.sql y 003_novahogar.sql. Habilita autenticación por correo y configura las URL de retorno. Usa Más herramientas → Usuarios para registrarte o entrar. El espacio conectado comienza vacío. El bucket lens-private usa una carpeta por usuario y enlaces de cinco minutos. Prueba con dos cuentas antes de incorporar información comercial.

Para IA local activa LENS_LOCAL_AI=true y configura la clave en el servidor limitado a 127.0.0.1. La extracción de NovaHogar funciona sin sesión con OPENAI_API_KEY en el servidor y usa siempre gpt-4.1-mini. El asesor remoto sigue reservado a cuentas o desarrollo local. Pulsa Extraer con IA para enviar el documento autorizado. Las líneas ausentes se deben revisar manualmente. El modelo no modifica existencias. Se intenta SKU, código, nombre o alias, tokens y después la sugerencia semántica opcional, con hasta 200 productos y 100 líneas. Las coincidencias aproximadas requieren confirmación. La similitud no es una probabilidad de acierto. El asistente utiliza reglas locales por defecto. Con OpenAI interpreta un resumen de métricas sin ejecutar acciones. Los resultados generativos pueden contener errores. Para cuentas se permiten seis solicitudes por minuto e instancia.

## Supuestos y medición

- Importes en pesos dominicanos. Se redondean líneas y totales a centavos. Decimal.js se usa para redondeo y costo promedio. Parte de la aritmética intermedia emplea Number. No se realizan conversiones de moneda.
- Costo promedio móvil por SKU global entre almacenes = (valor anterior + costo de entrada) / unidades resultantes. Los descuentos se registran como importes por línea. El ITBIS recuperable se excluye del inventario. Los otros impuestos y el ITBIS no recuperable se distribuyen según el valor neto. Las ventas conservan el costo a la fecha de registro. El orden de confirmación determina el costo y no se recalculan períodos por documentos atrasados.
- Beneficio bruto = ventas netas de descuentos menos costo vendido. Resultado operativo estimado = beneficio bruto menos gastos operativos registrados. Las compras de mercancía no se imputan directamente al gasto. Caja suma cobros menos pagos. Mixto modela efectivo inicial más crédito. Los recibos internos no son comprobantes fiscales autorizados. Las transferencias son movimientos opuestos. Los ajustes manuales de unidades no contabilizan reembolsos. Usa el recibo de una venta pagada para la devolución integral.
- La previsión requiere 28 días de historial y al menos cinco días con ventas. Compara la media móvil de siete días y una regresión lineal por origen móvil en el 20 % final de hasta 365 días con disponibilidad. Selecciona el menor error absoluto medio. WAPE = suma de errores absolutos / ventas observadas cuando el denominador es positivo. La seguridad es una heurística basada en MAE y plazo. Se utilizan día, mes, descuento del día anterior e indicadores de temporada por categoría. Los patrones comerciales sintéticos representan calor, regreso a clases, Día de las Madres, Black Friday y Navidad. Los días sin existencias ni ventas se excluyen. No se modela demanda perdida. La selección usa el mismo segmento de evaluación, por lo que las métricas son exploratorias.
- El piloto propuesto compara ocho negocios durante quince días. Las mediciones se registran por código y fase. Las metas son hipótesis. El tiempo y las tasas de error y discrepancia se comparan con su media inicial. La exactitud usa campos correctos frente a documentos revisados manualmente. La satisfacción usa respuestas 4 o 5 entre respuestas válidas. Las fechas y la equivalencia de tareas se deben comprobar manualmente. No se ha realizado investigación con participantes reales.

## Despliegue en Vercel y límites

En Vercel importa `jtessariol-debug/Facturalensai`, selecciona la rama `main` y deja el directorio raíz en `./`. Selecciona Next.js, Node.js 22.x, instalación con `npm ci`, compilación con `npm run build` y salida automática. Usa las variables de la tabla anterior en el panel del proyecto. Para una demostración sin servicios externos deja las claves vacías. No uses el prefijo NEXT_PUBLIC para OPENAI_API_KEY. Tras publicar, comprueba el dashboard y las descargas de ambos PDF. Los datos locales de Windows no se transfieren al dominio público.

Configura las variables del entorno de producción, mantén el modo local de IA desactivado y ejecuta las migraciones primero. Registra el dominio en Supabase. Verifica Auth, Storage, RLS, PDF reales y consumo del proveedor en un despliegue de prueba.

El alcance actual es de demostración y piloto controlado. Solo el propietario opera su espacio. El rol de lectura está reservado y no hay invitaciones ni administración multiusuario completa. El estado se vuelve a enviar en cada escritura, con límite de 12 MB en PostgreSQL. Las validaciones de negocio se reparten entre cliente y base de datos. Antes de un uso comercial se requieren operaciones de servidor especializadas, protección distribuida de cuotas, copias y retención de documentos, análisis de seguridad y conciliación contable. Restablecer los registros no purga archivos ya cargados. Los filtros de período y categoría afectan documentos y rentabilidad, los movimientos y directorios conservan su historial completo. Las órdenes son de una referencia por orden. La búsqueda superior filtra el catálogo. El lector de barras admite entrada de teclado. El control por lotes es informativo y no implementa despacho por caducidad. No se ha verificado la integración con cuentas externas ni publicado la aplicación.

