# Spec 018 · Tareas

> Estado:
> - `DONE`: hecho.
> - `TODO`: se puede hacer ya (gestión o definición, sin código de interfaz).
> - `BLOCKED`: depende de una pregunta abierta o de una decisión.
>
> **No hay tareas `DONE`: F-22 no está implementada.** Todas las tareas de implementación están `BLOCKED` por **Q-002** (planos reales) y **Q-006** (numeración real). Cada tarea traza a FR o NFR y a AC.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Gestionar con el CRAI y Planta física la entrega de los planos arquitectónicos reales de los pisos 1, 2 y 3, en PNG, JPG, SVG o PDF | FR-016, FR-020; AC-001, AC-021; Q-002 | TODO (gestión) |
| T-002 | Obtener del CRAI la numeración oficial de salas en grupo, cubículos y zonas, y el equipamiento de las salas Digicampus | FR-003, FR-005; AC-002; Q-006 | TODO (gestión) |
| T-003 | Someter PDR-025 a aprobación del CRAI junto con el alcance de esta spec | FR-001…FR-021; Art. 17 | TODO (gestión) |
| T-004 | Definir el modelo de datos del plano (pisos sobre `ubicaciones`, `planos/{piso}` con figuras en coordenadas normalizadas, borrador y publicado, zonas no reservables) y el contrato obligatorio «figura → `recursoId`», y registrarlo en `data-model.md` con sus reglas de acceso. **Único paso preparatorio que no depende de los planos** | FR-002, FR-015, FR-017, FR-018; AC-004, AC-005, AC-015, AC-022 | TODO |
| T-005 | Decidir la leyenda de estados: reconciliar los seis colores de S03 §5 con el código de colores de la grilla (registrado en `brand-identity.md`) y con el rojo de acción (Q-003) | FR-007; AC-003 | BLOCKED (decisión) |
| T-006 | ADR de la biblioteca gráfica del plano y del editor (SVG, Konva.js, Fabric.js o D3.js), con versión exacta y sin CDN sin SRI | NFR-007; SEC-05 | BLOCKED (depende de ADR-006) |
| T-007 | Cargar el plano real de cada piso como activo con `claude.use('assets')`, sin alterar el original, y crear su versión en borrador | FR-016, FR-017; AC-021, AC-023 | BLOCKED (Q-002) |
| T-008 | Editor de administración: dibujar rectángulos, cuadrados y polígonos; mover, redimensionar, rotar; colores; nombre y código; eliminar; guardar; previsualizar y publicar | FR-003, FR-014; AC-002, AC-023 | BLOCKED (Q-002, T-004, T-006) |
| T-009 | Validación del vínculo figura → recurso existente, sin crear recursos nuevos ni duplicados | FR-015; AC-005 | BLOCKED (T-004) |
| T-010 | Vista «Plano» como tercera representación de `#buscar`, con selector de piso y conservación de la consulta | FR-001, FR-009; AC-004, AC-024 | BLOCKED (Q-002) |
| T-011 | Pintar el estado de cada figura con `estadoRango` sobre `stBase` (sin lógica nueva), con leyenda, estado en texto y actualización al crear, modificar o cancelar | FR-006, FR-007, FR-008; AC-003, AC-006, AC-007, AC-008 | BLOCKED (Q-002, T-005) |
| T-012 | Panel del espacio reutilizando la ficha existente, con los campos de `recursos` | FR-005; AC-009 | BLOCKED (Q-002) |
| T-013 | Paso del plano a «Tu selección», recomendaciones obligatorias y formulario precargado; concurrencia con el *lease* existente | FR-010, FR-011; AC-010, AC-011 | BLOCKED (Q-002) |
| T-014 | Zoom y pan sobre el `viewBox`, con diseño adaptable y sin desplazamiento horizontal de la página; respeto de `prefers-reduced-motion` | FR-004, NFR-002, NFR-003; AC-012, AC-019, AC-022 | BLOCKED (Q-002) |
| T-015 | Filtros del plano (incluidos nombre o código y equipamiento, que hoy no existen en la consulta) con destacado de resultados | FR-012; AC-013 | BLOCKED (Q-002) |
| T-016 | Resumen inferior de total, disponibles, ocupados y fuera de servicio, tomado de los indicadores existentes | FR-013; AC-014 | BLOCKED (Q-002) |
| T-017 | Zonas de libre acceso, circulación y servicios: visibles, no seleccionables para reservar | FR-018; AC-015 | BLOCKED (Q-002, T-004) |
| T-018 | Permisos del editor por rol y anotación en `security.md` de la validación en el servidor para pisos, planos y figuras | FR-019, NFR-009; AC-016 | BLOCKED (T-004) |
| T-019 | Accesibilidad: recorrido con teclado, foco visible, estado expuesto, alternativa completa en «Espacios disponibles» y auditoría con axe-core | NFR-001; AC-017, AC-018 | BLOCKED (Q-002) |
| T-020 | Dejar la estructura preparada para la analítica por piso con las reservas existentes, sin colecciones nuevas | FR-021; AC-025 | BLOCKED (T-004) |
| T-021 | Automatizar TC-001…TC-025 como parte de la suite de regresión versionada | AC-001…AC-025; TD-011 | BLOCKED (Q-002) |
| T-022 | Actualizar `project-status.md` (F-22), `product-decisions.md` (PDR-025), `user-flows.md`, `brand-identity.md` y `progress.md` cuando cambie el estado | FR-001…FR-021; Art. 14, Art. 15 | BLOCKED (sigue a T-003) |
| T-023 | Definir y medir la métrica de repintado del plano del piso 2 (40 figuras) al cambiar la consulta, en escritorio y en celular | NFR-008 | BLOCKED (Q-002) |
| T-024 | Revisión previa a cualquier publicación: privacidad (sin datos de quien reserva), identidad (solo el plano real, sin imágenes de banco), datos ficticios solo en la demo y ninguna modificación de `base.js` | NFR-004, NFR-005, NFR-006, NFR-010; AC-020, AC-021 | BLOCKED (Q-002) |
