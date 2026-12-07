# Spec 013 · Plan técnico

> Describe **cómo se implementó** en el prototipo (2026-12-04) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Un módulo único, `fin-reserva.js`, dentro de una función autoejecutada, que extiende la plataforma **sin modificar** `base.js` ni `modulos.js` (ADR-005). Inyecta sus propios estilos con prefijo `fr-` en `<style id="frCss">` y se carga entre `unificado.js` y `perfil-encuesta.js`.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Hora de referencia | `sincronizar()` con `fetch(HEAD)` a la propia página y la cabecera `Date`; `ahora() = Date.now() + offset`. Se repite cada 10 min y al volver la pestaña a visible | FR-008, NFR-007 |
| Motor | Un solo `setInterval(tick, 1000)` que decide aviso e invitación automática; sin temporizadores por reserva, para no duplicar avisos | FR-001, FR-012 |
| Estado del aviso | Triple marca: `mostrados` (memoria), `crai-aviso-fin-<código>` (`localStorage`) y `avisoFin` en la reserva | FR-002, A4 |
| Aviso | `<dialog id="frAviso">` con cuenta regresiva en SVG (`stroke-dasharray`), `role="timer"`, y los dos botones de S07 | FR-003, FR-004, NFR-001 |
| Fin del uso | `finalizarUso` → `release` del tiempo restante alineado a franjas de `BASE` (15 min) + `patchItem` a `finalizada` con `checkout`; luego abre la encuesta | FR-005 |
| Notificaciones | `Notification` solo con permiso y contexto seguro; se pide desde la confirmación y desde Mis reservas. Nunca sustituye al aviso interno | FR-006 |
| Definición de la encuesta | `PREG_V2` + `DEF_BASE` (`versionPreguntas: 2026-12-v2`, `automatica: 'fin-reserva'`, 3 secciones). `CRAI_ENC_FIN_RESERVA_V2(prev)` conserva las preguntas anteriores marcadas `activa:false` | FR-013, FR-029 |
| Encuesta | Un `<dialog id="frEval">` repintado por paso (`pinta`), con borrador en `localStorage` y validación por paso (`validar`) | FR-013…FR-017 |
| Identificación del espacio | `espDeCat(categoriaId)` sobre la lista fija `ESPACIOS`; la pregunta 1 se resuelve sola y se muestra como tarjeta de solo lectura | FR-014, A1 |
| Guardado | Clave fija `fr-<código>` en `respuestas/{uid}`; relectura previa (`ref.get()`) para rechazar duplicados y validación de valores antes de escribir | FR-018, FR-019, NFR-006 |
| Vistas del usuario | Envoltura de `renderMis` (`marcarMis`) y de `xListaEncuestas` (`seccionExperiencia`); `xEncAbierta` devuelve `false` para encuestas automáticas | FR-022, FR-023, FR-024 |
| Panel | Registro en `TABS` con los roles de `XAN`, descripción en `XLEAD` y envoltura de `xBody`; derivados puros (`evaluaciones`, `finalizadasTodas`, `avg`, `pctOk`) recalculados en cada `panel(el)` | FR-026, FR-027, NFR-008 |
| Exportación | `S.downloads.save()`; CSV con BOM y XLSX con `window.XLSX` si está disponible | FR-028 |
| Demo | `demo()` con generador seudoaleatorio de semilla fija, solo si existe `DEMO_UID`; marca `demo:true` | FR-030, NFR-009 |
| Migración local | `migrar()` actualiza la definición guardada a `2026-12-v2` solo con `window.CRAI_LOCAL` | FR-029 |

## Riesgos y deuda

- **R-03:** el aviso y la invitación automática solo funcionan con la plataforma abierta. Mitigación real pendiente: worker y correo o push desde el servidor (FR-007).
- **R-04 / NFR-008:** el panel recorre todas las respuestas de todos los usuarios en cada repintado; el detalle se corta en las 400 filas más recientes.
- **TD-001:** `ESPACIOS` duplica el catálogo de categorías dentro del módulo (A1).
- **TD-003:** se añaden cinco envolturas más (`renderMis`, `confirmacion`, `xListaEncuestas`, `xEncAbierta`, `xBody`); el orden de carga importa (R-05).
- **TD-006 / NFR-006:** toda la validación (dueño, estado, unicidad) está en el cliente; SEC-02 permite escribir `respuestas/{uid}` directamente.
- **TD-007:** el aviso usa colores literales ámbar y naranja (`#F2A922`, `#E8741C`) sin token en `design-system.md`, siguiendo S07 §5. Propuesta de token pendiente.
- **TD-011:** `t12` se escribió contra la **primera versión** de la evaluación (campos `q1`…`q5`, `calificacion`); su parte de encuesta ya no corresponde al código. La versión de 9 preguntas está cubierta por `t17`.
- **Q-009, Q-013, Q-014:** ambigüedades abiertas que pueden cambiar FR-001, FR-009, FR-021 y FR-024.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-014 en adelante.

1. Respuesta del CRAI a Q-009, Q-014 y Q-013, y ajuste del texto del ícono o de BR-037.
2. Verificación de los AC sin evidencia (ventana de 60 días, permiso de notificación, exportación a Excel, accesibilidad).
3. Reescritura de `t12` contra la encuesta vigente y versionado de la suite (TD-011).
4. Decisión sobre leer los espacios del catálogo (TD-001) y sobre hacer configurables la ventana de 24 h y los 30 min.
5. Validación en el servidor de la unicidad y la propiedad de la evaluación antes de cualquier uso real (NFR-006).
6. Definición de una métrica para el panel (NFR-008).
