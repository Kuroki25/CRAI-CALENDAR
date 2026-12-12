# Spec 012 · Plan técnico

> Describe **cómo se implementó** en el prototipo (informes originales del 2026-12-02 al 03; corrección PDR-019 el 2026-12-04) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

El motor de informes vive en `modulos.js` y la corrección de PDR-019 en `perfil-encuesta.js`, **envolviendo** las funciones de `modulos.js` sin modificarlas (ADR-005). El orden de carga `modulos.js` → `perfil-encuesta.js` es condición de funcionamiento (R-05).

| Pieza | Decisión | Requisitos |
|---|---|---|
| Estado de los filtros | Un único objeto `S.x.d` compartido por Dashboard, Indicadores e Informes; `xBindFiltros` escribe en él y llama a `renderAdminBody()` | FR-005, FR-006 |
| Conjunto de datos | `xRange(desde,hasta)` devuelve `{R, RC, K, V, ind, casos, activos, inter}` ya filtrado; los informes nunca vuelven a filtrar por su cuenta | FR-006 |
| Catálogos vigentes | El envoltorio de `xFiltrosHTML` sustituye los `<select>` `#xdPr`, `#xdF`, `#xdC` y `#xdS` con `cambiaSel` y los regenera con `selProgramas`, `selFacultades`, `selCategorias` y `selServicios` | FR-007, FR-009 |
| Histórico | `datosHist()` recoge los valores presentes en usuarios, respuestas, casos y reservas; lo que no está en el catálogo vigente se agrupa en un `<optgroup>` rotulado | FR-008 |
| Facultad canónica | `facCanon` lleva nombres cortos o antiguos a una de las 6 facultades vigentes; el envoltorio de `xRange` desactiva el filtro de la base, deja que calcule y vuelve a filtrar comparando con `facCanon` | FR-010 |
| PDF con nombres completos | El envoltorio de `xPDF` cambia temporalmente `S.x.d.prog` y `S.x.d.fac` por la etiqueta de la opción seleccionada (`etiquetaFiltro`, con respaldo en la lista del catálogo) y los restaura en `finally` | FR-011 |
| Encabezado del PDF | `splitTextToSize` al ancho útil (`W-80`) y desplazamiento del primer bloque según el número de líneas | FR-012 |
| Generación | jsPDF 2.5.1 + AutoTable 3.8.2 (PDF), SheetJS 0.18.5 (Excel) y CSV propio; todos comprobados antes de usarse (`window.jspdf`, `window.XLSX`) | FR-013…FR-015, FR-019 |
| Entrega | `S.downloads.save({filename, data})` sobre `claude.use('downloads')`; el error `cancelled` no muestra mensaje | FR-018 |
| Trazabilidad | `audit('Descargó informe', …)` después de cada descarga | FR-020 |

## Riesgos y deuda

- **R-05 · orden de carga.** Si `perfil-encuesta.js` se cargara antes que `modulos.js`, los filtros volverían al comportamiento anterior y el PDF imprimiría claves normalizadas.
- **TD-001 · catálogos duplicados.** Tres fuentes de facultades conviven: `FACS` (4, `modulos.js`), `CAT.facultades` (6, `perfil-encuesta.js`) y el campo `facultad` de la colección `programas`. `facCanon` compensa la diferencia en tiempo de consulta; no la resuelve (Q-020).
- **TD-003 · extensión por envoltura.** La corrección depende de sustituir cadenas de HTML (`cambiaSel`, `etiquetaFiltro` sobre el DOM): si cambian los `id` de los `<select>` en `modulos.js`, el envoltorio deja de aplicarse en silencio (hay `try/catch` con `console.warn`).
- **Q-017 · defecto abierto.** El «Análisis de comentarios» mezcla datos de toda la base con un informe filtrado.
- **Q-011.** Sin tiempos objetivo configurados, la columna «Vencidos» siempre vale 0.
- **SEC-05.** Los tres generadores llegan por CDN sin SRI ni CSP; en pruebas se sirven desde `vend/node_modules` (t24).

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-008 en adelante.

1. Decidir Q-017 y corregir el «Análisis de comentarios» (FR-022).
2. Resolver los dos riesgos de privacidad de NFR-001 y NFR-002 (asignarles `Q-xxx`).
3. Verificar los AC sin evidencia: Excel, CSV, auditoría, vista previa y mensajes sin librería.
4. Automatizar t22 y t24 como regresión versionada, sin rutas de la sesión (TD-011).
5. Unificar el catálogo de facultades y programas (TD-001, Q-020) para poder retirar `facCanon`.
6. Definir la métrica de NFR-008.
