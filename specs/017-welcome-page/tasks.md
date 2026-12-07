# Spec 017 · Tareas

> Estado:
> - `DONE`: ya construido, **absorbido por el flujo unificado** (F-20, spec 001). Se reconstruye del código, no se vuelve a hacer.
> - `BLOCKED`: depende de la aprobación del CRAI (PDR-024) o de un insumo que falta.
> - `TODO`: se puede avanzar sin la aprobación.
>
> Casi todas las tareas de la propuesta están `BLOCKED`: sin spec aprobada no se implementa (art. 1 y art. 17).

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Hero del inicio con la ilustración original del banner, etiqueta de concepto, título y entrada a la búsqueda | FR-001, AC-001 | DONE (`shellInicio`, `.u-hero`) |
| T-002 | Tarjeta de búsqueda en el inicio con fecha, horario, tipo y personas, y filtros secundarios plegados | FR-002, AC-002 | DONE (`formHTML`, `#uSearch`) |
| T-003 | «Espacios por piso» con ilustración por piso y tipos del catálogo | FR-003, AC-003 | DONE (`.u-pisos`, `.u-pi`) |
| T-004 | Menú «Reservar espacio» agrupado por piso en la barra superior | FR-004, AC-004 | DONE (`montarAcceso`, `#qresB`) |
| T-005 | Compromisos de uso obligatorios antes de confirmar, con aceptación registrada | FR-005, AC-005 | DONE (BR-021, `#uRec`) |
| T-006 | Pie con el concepto de marca y el horario de servicio | FR-006, AC-006 | DONE (`.u-foot`) |
| T-007 | Obtener la **aprobación del CRAI** de la página de bienvenida y cerrar PDR-024 | FR-007…FR-018 | BLOCKED (`PENDIENTE (sin Q asignada)`) |
| T-008 | Sección «¿Qué necesitas hoy?» con tarjetas generadas desde las categorías activas, títulos del catálogo y acción que carga el tipo en la consulta | FR-007, FR-008, AC-007, AC-008, AC-009 | BLOCKED (T-007) |
| T-009 | Sección «El CRAI en cifras» con conteos reales y su nota de contexto | FR-009, FR-011, AC-010 | BLOCKED (T-007) |
| T-010 | Definir con el CRAI qué cuentan «Recursos tecnológicos» y «Espacios de aprendizaje» y de dónde salen | FR-010, AC-011 | BLOCKED (`PENDIENTE (sin Q asignada)`) |
| T-011 | Indicadores de disponibles, reservados y fuera de servicio en el inicio, reutilizando `evaluar` | FR-012, AC-012 | BLOCKED (T-007) |
| T-012 | Ampliar el pie con el logotipo original, la institución y el aviso de Ley 1581 | FR-013, AC-006 | BLOCKED (T-007; logotipo blanco: Q-018) |
| T-013 | Panel «Compromisos de uso» consultable y aviso en celular, leyendo el texto único de BR-021 | FR-014, AC-013 | BLOCKED (T-007) |
| T-014 | Sección «Cuéntanos qué vas a hacer» y definición administrable del mapeo necesidad → tipo | FR-015, AC-014 | BLOCKED (T-007 y mapeo `PENDIENTE (sin Q asignada)`) |
| T-015 | «Tu próxima reserva» en el inicio, solo con datos del propio usuario | FR-016, AC-015, NFR-006 | BLOCKED (T-007; SSO: Q-007) |
| T-016 | Diseñar la composición bento y registrarla en `component-inventory.md` | FR-017 | BLOCKED (T-007) |
| T-017 | Montar el módulo como envoltorio de `shellInicio`, con su prefijo CSS y su lugar en el orden de carga | FR-018, NFR-005 | BLOCKED (T-007) |
| T-018 | Pruebas de accesibilidad (axe-core y teclado) y de celular de 390 px sobre las secciones nuevas | NFR-001, NFR-002, AC-016 | BLOCKED (T-007) |
| T-019 | Conciliar los colores y los tamaños del lienzo con los tokens vigentes y registrar las diferencias en `design-system.md` y `brand-identity.md` | NFR-003, AC-017 | TODO |
| T-020 | Pedir los insumos visuales: ilustraciones propias de Zona Audiovisual y Zona de Películas y corrección de las existentes (Q-021); logotipo blanco y manual de marca (Q-018) | NFR-003, AC-017 | TODO |
| T-021 | Definir la métrica de rendimiento de la bienvenida (tiempo de carga y de recálculo con 63 recursos) | NFR-007 | TODO |
