# Spec 001 · Plan técnico

> Describe **cómo se implementó** en el prototipo (2026-12-04) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Un módulo nuevo, `unificado.js` + `unificado.css`, montado sobre la plataforma **sin modificar** `base.js` ni `modulos.js` (ADR-005, NFR-007).

| Pieza | Decisión | Requisitos |
|---|---|---|
| Estado | Objeto global `S.u` con la consulta, la vista, la selección y la aceptación; derivados puros (`conjunto`, `evaluar`, `alternativas`) recalculados en cada `refresh` | FR-005, FR-007, FR-015; [shared-state.md](../../docs/architecture/shared-state.md) |
| Rutas | Se reutiliza `#inicio` para la portada y se agrega `#buscar` para los resultados. El envoltorio de `renderShell` decide qué pantalla pintar | FR-001 |
| Inicio | `shellInicio`: hero con la ilustración del banner, formulario `formHTML`, «Espacios por piso» | FR-002 |
| Menú rápido | `montarAcceso` + `menu` en la barra superior; `elegirTipo` carga el tipo en `S.u` | FR-021 |
| Validación | `validarQ` (consulta) y `motivoTipo` (compatibilidad del tipo) **sin modificar** la consulta | FR-003, FR-004 |
| Disponibilidad | `estadoRango` sobre `stBase` de la base (misma fuente de verdad de franjas) | FR-011 |
| Lista | `tipoHTML` por tipo; expansión con `S.u.abiertos`; mosaico de recursos | FR-008, FR-009, FR-010 |
| Horario | `horario()` reutiliza `renderGrid` sustituyendo temporalmente `filtrados` y `S.f` (TD-004); `clicGrilla` valida la duración | FR-013, FR-014 |
| Alternativas | `alternativas()` recorre franjas con la misma duración sobre el mismo conjunto | FR-012 |
| Selección y recomendaciones | `selBar`, `abrirRec`, `recOk`; envoltorios de `crearReserva` (bloquea sin aceptar), `putItem` (agrega `recomendaciones`) y `confirmacion` (muestra la aceptación y limpia el estado) | FR-016, FR-017, FR-019 |
| Paso al formulario | `formReserva` copia `S.u.sel` a `S.sel` y llama al `openDrawer` existente. El campo dinámico de perfil lo agrega `perfil-encuesta.js` (`campoReserva`) | FR-018 |
| Concurrencia | Aviso en `abrirRec` y `uRefresh` cuando la selección deja de estar libre; garantía final en `claim` | FR-019 |
| Integración en las versiones | Publicadas: se incrusta como `<script>` entre la base y `fin-reserva`; se retira el bloque de `recomendaciones.js`; imágenes en `img/`. Paquete: `js/unificado.js`, `css/unificado.css`, `img/` | — |
| Diferencias por versión | Etiqueta «PROTOTIPO» solo con la clave `crai-prototipo-unificado`; `migrarServicios` solo con `window.CRAI_LOCAL`; el envoltorio de `demoBar` solo si existe la función | NFR-005 |

## Riesgos

- **R-05:** orden de carga de los envoltorios. El script unificado debe cargarse después de `modulos.js` y antes de `fin-reserva.js` y `perfil-encuesta.js`.
- **TD-004:** sustitución temporal de `filtrados`.
- **Q-001:** la sección §11+ de la especificación de origen podría pedir cambios en la selección.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-010 en adelante.

1. Aprobación formal y texto completo de S05 (Q-001).
2. Verificación de los AC sin evidencia.
3. Auditoría de accesibilidad.
4. Decisión sobre la persistencia al recargar (FR-015).
5. Pruebas unitarias de las reglas puras.
6. Corrección de `LEEME.md`, que todavía describe `recomendaciones.js` (TD-009).
