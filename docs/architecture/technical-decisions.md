# Registro de decisiones técnicas (ADR)

> Responsabilidad: decisiones técnicas tomadas (de forma explícita o implícita en el código) y las pendientes. Las de producto están en [../product/product-decisions.md](../product/product-decisions.md).
>
> **Estados:**
> - `ACCEPTED (prototipo)`: vale para el prototipo y no compromete producción.
> - `PROPOSED`: propuesta sin aprobar.
> - `PENDING`: decisión necesaria y aún no tomada.
> - `SUPERSEDED`: reemplazada.
>
> Para registrar una nueva, se agrega una fila y una sección con contexto, decisión y consecuencias.

| ID | Decisión | Estado |
|---|---|---|
| ADR-001 | SPA en HTML, CSS y JS sin framework ni compilación | ACCEPTED (prototipo) |
| ADR-002 | Navegación por fragmento `#ruta` | ACCEPTED (prototipo) |
| ADR-003 | Capa de runtime `claude.use()` como frontera de datos | ACCEPTED (prototipo); base para la migración |
| ADR-004 | Ocupación por recurso y fecha en franjas de 15 min, con *lease* | ACCEPTED (prototipo); producción: reemplazar (ADR-006) |
| ADR-005 | Extensión de la base envolviendo funciones globales | ACCEPTED (prototipo); deuda TD-003 |
| ADR-006 | **Stack y arquitectura de producción** | **PENDING** |
| ADR-007 | Librerías por CDN con versión fija; códigos de barras Code 128 propios | ACCEPTED (prototipo) |
| ADR-008 | Correos por cola + worker de servidor; nunca desde el cliente | ACCEPTED |
| ADR-009 | Catálogos de perfil incrustados en el JS (`perfil-encuesta.js`) | ACCEPTED de facto; **revisar** (TD-001) |
| ADR-010 | Datos ficticios solo en la demo (identificador `DEMO_UID`, generador) | ACCEPTED |
| ADR-011 | Versión de la aceptación de recomendaciones (`version:'2026-12'`) y de preguntas (`versionPreguntas`) guardada con cada registro | ACCEPTED |
| ADR-012 | `recomendaciones.js` reemplazado por las recomendaciones del flujo unificado | SUPERSEDED (2026-12-04) |
| ADR-013 | GitHub Pages como alojamiento del prototipo para pruebas, sin decidir el stack de producción | PROPOSED (2026-12-07) |
| ADR-014 | Capa de integración `fusion/` sobre Reserva y el Calendario CRAI: envolver, fuente única `datos-crai.js` con siembra versionada y puente de solo lectura | ACCEPTED (prototipo integrado, 2026-12-09) |
| ADR-015 | Un script del Calendario se carga **antes** de su JS propio (`ruta-temprana-calendario.js`) | ACCEPTED (prototipo integrado, 2026-12-11) |
| ADR-016 | Sesiones de uso de computadores como servicio simulado en el navegador con la forma del contrato del backend (`CONTRATO-AGENTE.md`) | ACCEPTED (prototipo integrado); producción: ADR-006 |
| ADR-017 | Cuentas y roles de demostración en el navegador (PBKDF2-SHA256), sin SSO | ACCEPTED (prototipo integrado); producción: SSO (Q-007) |
| ADR-018 | Adjuntos en IndexedDB y librerías de Reserva servidas en local (`vendor/`), sin CDN | ACCEPTED (prototipo integrado) |

## ADR-001 · SPA sin framework

- **Contexto:** el prototipo se construyó y se publica dentro del entorno de artefactos de Claude, un solo HTML con capacidades `db`, `user`, `assets` y `downloads`. Debe funcionar también como paquete abierto con doble clic.
- **Decisión:** JavaScript clásico con estado global y plantillas de texto.
- **Consecuencias:**
  - (+) cero dependencias de compilación, fácil de inspeccionar y entregar;
  - (−) sin tipado, sin módulos ni pruebas unitarias aisladas, con acoplamiento por variables globales.
- **No implica** que producción use la misma tecnología (ADR-006).

## ADR-003 · Frontera de runtime

- **Decisión:** toda E/S pasa por `claude.use(name)`.
  - En la versión publicada la provee el entorno.
  - En local, `runtime-local.js`.
  - Para la institución, «basta con implementar esa misma interfaz sobre la API institucional» (`documentacion.html` §9).
- **Consecuencias:** permite reemplazar la persistencia sin tocar la interfaz.
- **Matiz:** las reglas de negocio están en el cliente, así que **no basta** con cambiar la capa de datos para tener seguridad: hay que mover la validación al servidor (ver [../engineering/migration-strategy.md](../engineering/migration-strategy.md)).

## ADR-004 · Ocupación y concurrencia

- **Decisión:** el documento `ocupacion/{recurso}__{fecha}` es el índice de disponibilidad.
  - El *lease* (1,2 s, hasta 10 intentos) serializa las escrituras sobre un recurso y fecha.
  - `claim` verifica y escribe las franjas.
  - La reserva se guarda después; si falla, se ejecuta `release`.
- **Consecuencias:**
  - (+) disponibilidad rápida y en tiempo real para todos;
  - (−) dos escrituras no atómicas;
  - (−) depende de que el cliente respete el protocolo;
  - (−) las reglas de acceso permiten escribir en `ocupacion` a cualquier usuario autenticado.
- **Para producción:** la restricción de exclusión de PostgreSQL ya está en el SQL preparado.

## ADR-006 · Stack de producción (PENDING)

**No se elige un stack en este paquete** (instrucción S12 §11).

Insumos para la evaluación:
- El SQL preparado supone PostgreSQL con `btree_gist`. Las políticas RLS usan `auth.uid()`, que es la convención de Supabase.
- El worker de correo supone Node 18+, `pg` y `nodemailer`, o Microsoft Graph.
- Autenticación: SSO UAO, protocolo desconocido (Q-007).
- Alojamiento: definido por TI (Q-007).

Criterios propuestos:
- validación de reservas en el servidor y transaccional;
- RLS o autorización equivalente;
- compatibilidad con SSO UAO;
- conservación de la interfaz y el comportamiento existentes (equivalencia funcional);
- capacidad del equipo de TI para operar la plataforma.

Requiere la aprobación del equipo y de TI. Se registra como ADR nuevo.

## ADR-009 · Catálogos de perfil en el código

- **Contexto:** la usuaria entregó listas de 98 programas, 6 facultades y 29 dependencias (S08, S11). Se incrustaron en `perfil-encuesta.js` desde `datos/catalogos-encuesta.json`.
- **Problema:**
  - contradice «No dejar categorías escritas en el código» (S01 §17);
  - duplica la colección `programas` (75) y `FACS` (4);
  - la administración no puede editarlas.
- **Propuesta (PROPOSED):** migrar los tres catálogos a colecciones administrables, como única fuente de verdad, y retirar las copias en el código. Requiere decidir cuál lista de programas es la institucional (Q-020).

## ADR-013 · Alojamiento del prototipo en GitHub Pages

- **Estado:** PROPOSED (2026-12-07). Pendiente de que el equipo CRAI confirme que el prototipo puede tener una URL pública.
- **Contexto:** el prototipo solo se podía ver abriendo archivos por `file://` o publicándolo en el entorno de artefactos de Claude, que exige cuenta. El CRAI necesita una URL para revisarlo y hacer pruebas en vivo. Es un sitio estático, sin servidor ni base de datos.
- **Decisión:** publicar la carpeta `app/` en GitHub Pages mediante un flujo de GitHub Actions, con una comprobación previa que bloquea la publicación si detecta datos personales (`app/verificar-publicacion.sh`).
- **Alcance, y lo que esta decisión NO es:**
  - **No decide el stack de producción.** Eso es **ADR-006**, que sigue `PENDING`. GitHub Pages sirve archivos estáticos y no puede alojar la validación en el servidor que exige la spec 023; ninguna de las dos cosas se resuelve aquí.
  - No convierte el prototipo en producción: no hay autenticación, ni base compartida, ni correo. Siguen vigentes R-01, R-02 y SEC-01…SEC-04.
  - No publica la documentación: el flujo sube **solo** `app/`.
- **Consecuencias:**
  - (+) una URL para revisar y probar, sin instalar nada ni iniciar sesión;
  - (+) el despliegue es reproducible y queda versionado;
  - (+) obliga a un control explícito de datos personales antes de cada publicación;
  - (−) el sitio es **público**: cualquiera con la URL lo ve, y eso pesa sobre SEC-06, SEC-09 y Q-019;
  - (−) cada visitante tiene sus propios datos en su navegador, así que **no** se puede probar la concurrencia entre dos personas (`001/TC-020`, Q-056);
  - (−) sin servidor, las reglas siguen validándose solo en el cliente (TD-006).
- **Alternativas consideradas:** seguir solo con `file://` (no permite pruebas remotas) y seguir solo en el entorno de artefactos (exige cuenta de Claude y no es institucional).
- **Reversible:** desactivar Pages retira la URL; no afecta al código ni a los datos.

## ADR-014 · Capa de integración `fusion/`

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-09). Specs 026, 027, 028.
- **Contexto:** el equipo entregó dos aplicaciones independientes (Reserva, 26 módulos; Calendario CRAI, un archivo de ~4.700 líneas) que comparten personas y servicios, con la «regla fundamental» de no cambiar ninguna (026/FR-002).
- **Decisión:** una carpeta `fusion/` que extiende ambas **desde fuera**, con el patrón de ADR-005 aplicado entre aplicaciones. A los `index.html` solo se agregan etiquetas `<script>`/`<link>`. Personas, áreas y servicios viven en un solo archivo de datos (`datos-crai.js`) que se siembra en el Calendario con versión (`versionSemilla`) y sin pisar lo editado (`editadoPorCRAI`). Reserva lee los datos del Calendario con `puente.js`, que **nunca escribe**.
- **Consecuencias:**
  - (+) una versión nueva de cualquiera de las dos se puede reemplazar sin perder lo añadido, si conserva los nombres de sus funciones;
  - (+) una sola fuente de personas y servicios (TD-001 no crece);
  - (−) la cadena de envolturas cruza dos bases de código ajenas y depende de nombres globales (TD-003, TD-018);
  - (−) no hay base compartida: la coherencia entre las dos se logra leyendo `localStorage` del otro.
- **Alternativas:** fusionar el código en una sola aplicación (rompe la regla del equipo); un iframe (no comparte sesión ni tema).

## ADR-015 · Script temprano en el Calendario

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-11). Spec 028.
- **Contexto:** el Calendario lee el fragmento de la URL de forma síncrona al arrancar y, si no reconoce la ruta, manda al asistente «Cuéntanos quién eres». Los scripts de `fusion/` se cargan al final y llegan tarde para `#inscripciones-<id>`.
- **Decisión:** `ruta-temprana-calendario.js` se carga como **primera** etiqueta: si la ruta es `#inscripciones-<id>`, la cambia por `#inscripciones` con `history.replaceState` y anota el id; `fusion-calendario.js` abre el formulario y restaura el hash. Es la única excepción al «todo al final».
- **Consecuencias:** (+) el enlace directo funciona sin editar el Calendario; (−) un paso más en el orden de carga (R-05).

## ADR-016 · Servicio simulado de sesiones de uso

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-10). Spec 027.
- **Decisión:** `sesiones-uso.js` implementa en el navegador las operaciones del backend descrito en `CRAI-App-Local/CONTRATO-AGENTE.md` (`iniciar`, `renovar`, `finalizar`, `latido`, `reporte`, `monitoreo`…) con respuestas `{ok, error, codigo}`, una sola autoridad del tiempo y exclusión por equipo y persona. Se rotula **SIMULADOR** en la interfaz.
- **Consecuencias:** (+) la interfaz no cambia cuando llegue el servidor real; (−) el tiempo y el estado se pueden editar desde el navegador (SEC-13). Producción: ADR-006, Q-066.

## ADR-017 · Cuentas de demostración en el navegador

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-10). Spec 027.
- **Decisión:** cuatro cuentas ficticias con roles `usuario`, `funcionario` y `admin`. Contraseñas derivadas con PBKDF2-SHA256 (120 000 iteraciones, sal por cuenta), comparación de tiempo constante, sesión de 120 min, bloqueo de 60 s tras 5 intentos, invitaciones de un solo uso.
- **Consecuencias:** (+) permite probar permisos por rol; (−) todo está en `localStorage` (SEC-11, SEC-12). Producción: SSO institucional (Q-007).

## ADR-018 · Adjuntos en IndexedDB y librerías locales

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-10). Spec 027.
- **Decisión:** los adjuntos (hasta 5 MB) se guardan en IndexedDB (`crai-adjuntos`) y se sirven como `/_blob/<id>`; `localStorage` no alcanzaba. Reserva local carga sus librerías desde `vendor/` y la fuente desde `vendor/fuentes.css` (en `app/` siguen por CDN, ADR-007).
- **Consecuencias:** (+) adjuntos reales de 5 MB y pruebas sin red; (−) dos formas de cargar librerías entre `app/` y el prototipo integrado (Q-064).

