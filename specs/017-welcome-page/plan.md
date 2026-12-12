# Spec 017 · Enfoque propuesto

> **Este documento no decide la implementación.** La etapa Plan del flujo SDD exige una spec aprobada ([../../docs/engineering/development-workflow.md](../../docs/engineering/development-workflow.md), art. 1 y art. 17 de la constitución), y PDR-024 está `PROPOSED`. Lo que sigue es el enfoque que se propondría; el plan real se escribe cuando el CRAI apruebe la propuesta.

## Lo que ya existe (búsqueda previa, art. 11)

Antes de proponer nada se revisó `project-status.md` (F-20, F-21), `component-inventory.md` y el código del inicio. Ya están construidos el hero, el buscador del inicio, «Espacios por piso», el menú «Reservar espacio», el pie con el concepto de marca y los compromisos de uso obligatorios. **No se vuelven a construir** (FR-001 a FR-006).

## Enfoque propuesto

| Pieza | Decisión propuesta | Requisitos |
|---|---|---|
| Módulo | Un módulo nuevo que **envuelve** `shellInicio` y agrega secciones al inicio, sin modificar `base.js` ni `unificado.js` (ADR-005). Carga después de `unificado.js` | FR-018, NFR-005 |
| Ruta | Ninguna nueva: todo ocurre en `#inicio`; las acciones desembocan en `#buscar` por `elegirTipo` | FR-007, FR-015, FR-018 |
| Datos de las tarjetas | Categorías activas del catálogo con sus conteos, capacidad y duración; sin listas escritas en código | FR-007, FR-008 |
| Cifras e indicadores | Derivados puros sobre el catálogo y la ocupación, reutilizando `evaluar` y `estadoRango`; un solo cálculo de disponibilidad | FR-009, FR-011, FR-012 |
| Cifras sin definición | La sección se renderiza con las cifras que existen; «Recursos tecnológicos» y «Espacios de aprendizaje» no se muestran hasta tener su definición | FR-010 |
| Compromisos de uso | Panel de consulta que lee el **mismo** texto y versión de las recomendaciones (BR-021); sin segunda lista | FR-014 |
| Próxima reserva | Lectura de las reservas del propio usuario; nada de otros usuarios | FR-016, NFR-006 |
| Pie | Se amplía `.u-foot` con el logotipo original, la institución y el aviso de Ley 1581 | FR-006, FR-013 |
| Identidad | Solo tokens de `design-system.md`; los colores del lienzo sin token se resuelven antes de codificar | NFR-003 |
| Prefijo CSS | Un prefijo propio del módulo, declarado en `design-system.md` y en `component-inventory.md` al implementar | NFR-005 |

## Riesgos y deuda

- **Duplicidad del inicio (art. 2, art. 9, art. 11; PDR-002).** Es el riesgo mayor: implementar S04 de forma literal crearía una segunda bienvenida y un segundo buscador. Mitigación: FR-001 a FR-006 marcados `ABSORBIDO`.
- **Cifras sin respaldo (PDR-003, art. 16).** Publicar «El CRAI en cifras» con números de ejemplo sería una violación directa de la regla de oro. Los `[n]` del lienzo son marcadores de diseño, no texto de interfaz.
- **R-05 · orden de carga.** Un módulo que envuelve `shellInicio` debe cargarse después de `unificado.js`; si se adelanta, el envoltorio se pierde.
- **TD-001 · catálogos duplicados.** Las tarjetas y las cifras deben leer el catálogo, no listas nuevas; cualquier lista propia haría crecer TD-001.
- **TD-007 · espaciado y breakpoints sin tokens.** El lienzo introduce su propia escala (radios de 6, 10, 12 y 16 px; 16 cortes ya existentes en el CSS): la sección aumentaría TD-007 si no se consolida.
- **Insumos externos.** Q-021 (ilustraciones), Q-018 (logotipo blanco y manual de marca), Q-002 (planos) y Q-007 (SSO) condicionan el resultado visual.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md).

1. **Aprobación del CRAI de PDR-024** (`PENDIENTE (sin Q asignada)`): bloquea todo lo demás.
2. Definición de «Recursos tecnológicos» y «Espacios de aprendizaje» (FR-010).
3. Decisión sobre la descripción y la fotografía por piso, que hoy no tienen campo en `ubicaciones`.
4. Definición y lugar de administración del mapeo necesidad → tipo (FR-015).
5. Diseño de la composición bento, no materializada en el lienzo (FR-017).
6. Resolución de las diferencias de color y tipografía entre el lienzo y los tokens vigentes (NFR-003, A3 de la spec).
7. Insumos de marca e ilustraciones: Q-018 y Q-021.
8. Métrica de rendimiento para NFR-007.
