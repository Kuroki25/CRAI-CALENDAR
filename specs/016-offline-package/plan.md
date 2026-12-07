# Spec 016 · Plan técnico

> Describe **cómo se construyó** el paquete entregado el 2026-12-04 y qué falta para cerrar la spec. No define el empaquetado de producción (ADR-006).

## Enfoque implementado

La estrategia es una sola: **no bifurcar el código**. El paquete reutiliza los mismos `js/` y `css/` de la plataforma y solo agrega un archivo, `runtime-local.js`, que implementa la interfaz que el entorno publicado provee. El resto del sistema no sabe en qué entorno corre.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Frontera de datos | `runtime-local.js` define `window.claude = { use }`. `base.js` queda **sin cambios** respecto a la versión publicada en su línea 76 | FR-003; ADR-003 |
| Persistencia | Un `Map` en memoria (`docs`) volcado a `localStorage` con 150 ms de retardo, bajo `<clave>-db`. Toda lectura y escritura clona con `JSON.parse(JSON.stringify(…))` para no compartir referencias | FR-004, FR-006 |
| Consultas y reactividad | `colRef` compone `where`/`orderBy`/`limit` de forma inmutable y `_run()` filtra por profundidad de ruta. `onSnapshot` registra oyentes en un `Set` y `avisar()` los dispara con `setTimeout(…, 0)` tras persistir | FR-004 |
| Escrituras parciales | `fusionar` hace fusión profunda y acepta el centinela `{__delete__: true}` para borrar una clave, igual que el servicio publicado | FR-004 |
| Concurrencia | Mapa `leases` con `holder` y vencimiento; `acquire` fuerza un mínimo de 1000 ms. Suficiente para que BR-006 se comporte igual con una sola pestaña | FR-005; ADR-004 |
| Semilla | `datos-catalogo.js` publica `window.CRAI_SEED` y `window.CRAI_ASSETS`; el runtime siembra **solo** si `docs` está vacío | FR-007 |
| Autenticación | No se simula: `user` responde según un rol guardado en `localStorage` y la barra local lo cambia recargando la página | FR-008, FR-009, FR-010 |
| Imágenes | Las rutas `/_blob/<id>` del catálogo se resuelven con un `MutationObserver` sobre `src`, en lugar de reescribir las plantillas | FR-012 |
| Separación de entornos | Una sola variable, `window.CRAI_LOCAL` (`modo` y `clave`), declarada en el `index.html` de cada copia. De ella se derivan las tres claves de almacenamiento y las ramas de demo | FR-013, FR-014, FR-015, FR-016 |
| Datos ficticios | El generador vive en `modulos.js` y solo se copia a `demo/`. El runtime lo invoca con dos guardas: `CONF.modo === 'demo'` y que no exista ningún documento `reservas/` | FR-014; ADR-010 |
| Entregables para TI | `datos/` (catálogo exportable, catálogos de perfil, códigos de barras) y `despliegue/` (tres esquemas y el worker). Ninguna credencial escrita: el worker exige variables de entorno | FR-018, FR-019, FR-020 |
| Documentación | `LEEME.md` para abrir el paquete y `documentacion.html` para el detalle. Hoy la fuente de verdad es este paquete de contexto, no `documentacion.html` (TD-010) | FR-021 |

## Riesgos y deuda

- **R-02:** el paquete no es infraestructura institucional. Mitigación: la barra local y el `LEEME.md` lo dicen; no presentarlo como producción.
- **R-05:** el orden de carga. `runtime-local.js` debe ir después de `datos-catalogo.js` y **antes** de `base.js`; si se invierte, `init()` no encuentra `window.claude` y la página muestra «Inicia sesión para usar CRAI Reserva».
- **SEC-05 / ADR-007:** CDN sin SRI ni CSP. Es además la causa de que «sin internet» no sea total (FR-023).
- **TD-009:** `LEEME.md` describe `recomendaciones.js`, retirado por ADR-012.
- **TD-010:** tabla mal formada en `LEEME.md` y `documentacion.html` congelada el 2026-12-03.
- **TD-011:** la evidencia por `file://` (t9, t10, t11) usa rutas absolutas de la sesión y se tomó sobre una versión del paquete que aún incluía `recomendaciones.js`.
- **TD-001:** `datos/` lleva las dos listas de programas (75 y 98) sin indicar cuál manda (Q-020).
- **TD-005, TD-006:** el runtime local no mejora la atomicidad ni mueve las validaciones al servidor; las hereda tal cual.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-008 en adelante.

1. Reconstruir la evidencia por `file://` sobre el paquete vigente, sin rutas de sesión (T-008, TD-011).
2. Corregir `LEEME.md` y `documentacion.html` (T-009, T-010; TD-009, TD-010).
3. Decidir si se empaquetan las librerías y la tipografía en local (T-011; SEC-05).
4. Revisión del paquete con el CRAI y con TI UAO, y respuesta a Q-007 antes de ejecutar los esquemas (T-012, T-013).
5. Auditoría de accesibilidad de la barra local (T-014).
