# Spec 008 · Plan técnico

> Describe **cómo está implementado** en el prototipo (corte 2026-12-04) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Todo vive en `base.js`, dentro del bloque `/* ---------- dashboard ---------- */`, más el bloque de salas grupales que aporta `modulos.js`. No hay módulo propio ni envoltorios: el panel es parte de la base, y la base llama a `salasGrupales` del módulo.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Acceso | Pestañas declarativas en `TABS`, filtradas por `rol()` en `renderSideNav`. El rol se decide en el cliente | FR-001, NFR-003 |
| Filtros | Estado `S.dash` (`desde`, `hasta`, `piso`, `cat`, `rec`, `tipo`, `agr`, `pers`); cada control hace `bind()` y repinta con `renderAdminBody()`. Sin persistencia entre sesiones | FR-002…FR-005 |
| Conjuntos | Dos funciones puras sobre el estado: `dashFiltrar()` (demanda) y `recsFiltro()` (oferta). `capMin(recs)` calcula la oferta en minutos día a día | FR-002, FR-003, FR-007, NFR-002 |
| Indicadores | `bResumen` arma un arreglo `k` de pares etiqueta/valor y lo pinta como `.kpis > .kpi`. Todo el cálculo es en memoria, en cada repintado | FR-006…FR-010, NFR-001 |
| Gráficas | SVG propio: `hbars` (barras horizontales con cifra en texto) y `vbars` (barras verticales agrupadas, 640 × 200, rejilla de 5 líneas, etiquetas adelgazadas con `step = ceil(n/14)`, `<title>` por barra). Colores tomados de los tokens con `getComputedStyle` (`--vino`, `--res`, `--mnt`, `--blk`, `--ok`). Sin librería de gráficos | FR-009, FR-013, NFR-004, NFR-006 |
| Salas grupales | `salasGrupales(it)` en `modulos.js`, con `esGrupal` por nombre de categoría | FR-011…FR-013 |
| Exportación | Una sola función `exportar(tipo)` arma las filas una vez y ramifica: CSV propio con BOM y comillas, o SheetJS `json_to_sheet` → `XLSX.write({type:'array'})`. Entrega por `S.downloads.save()` y deja rastro con `audit` | FR-015…FR-019, NFR-005, NFR-009 |
| Calendario | Reutiliza `renderGrid(target, staff=true)`: todos los recursos activos ordenados por código, sin los filtros públicos, y `detalleStaff` en las franjas con `data-rid` | FR-020, BR-003, BR-008 |
| Metas | Deliberadamente ausentes: ningún umbral, color condicional ni alerta por indicador (Q-012) | FR-021 |

## Riesgos y deuda

- **R-04 (NFR-001).** Suscripción a colecciones completas y cálculo en el cliente. Con 63 recursos el riesgo es bajo; crece con el histórico de reservas, no con los recursos. Mitigación prevista: agregaciones y paginación del lado servidor al migrar.
- **R-05.** `bResumen` llama a `salasGrupales` sin guarda (`typeof`): si `modulos.js` no se carga o cambia de orden, el resumen completo falla. Contradice el sentido de ADR-005 (los módulos extienden la base, no al contrario) y aumenta **TD-003**.
- **SEC-04 / SEC-06.** El acceso a la pestaña y la casilla de datos personales se deciden en el cliente; la exportación con Nombre, Identificación y Correo depende de que el runtime impida el acceso a quien no es editor.
- **SEC-05 / ADR-007.** SheetJS por CDN sin SRI ni CSP. La prueba debe correr con el CDN bloqueado y verificar la degradación.
- **TD-011.** Sin suite versionada: nada de esta spec está verificado.
- **NFR-002.** El tope de 400 días en `capMin` es silencioso.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), de T-009 en adelante.

1. Resolver Q-012 antes de añadir cualquier semáforo, y decidir qué pasa con las cifras de referencia ya escritas en los textos de las gráficas.
2. Decidir las seis preguntas abiertas de [spec.md](spec.md#preguntas-abiertas-de-esta-spec) (utilización con días futuros, indicadores «ahora», etiquetas sin año, rol analista, «Total de usuarios»).
3. Verificar los AC con scripts reproducibles y guardarlos en `specs/008-reservation-analytics/evidence/`.
4. Pruebas unitarias de `pct`, `capMin`, `dashFiltrar`, `periodo` y las agregaciones de `salasGrupales`: son funciones puras o casi puras y son la base del criterio de equivalencia con diferencia 0.
5. Auditoría de accesibilidad de las gráficas y decisión sobre una tabla alternativa.
6. Poner una guarda sobre `salasGrupales` o mover el bloque a un módulo que envuelva `bResumen` (requiere tocar la base: plan aparte).
