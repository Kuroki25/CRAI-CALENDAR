# Spec 012 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC. Las tareas DONE se reconstruyen del código y del registro de `docs/handoff/progress.md` del 2026-12-04 (15:14 y 15:23).

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Pestaña «Informes» con roles `XAN`, selector `#xiTipo` y botones de PDF, Excel y CSV | FR-001, FR-002, NFR-004; AC-001, AC-002 | DONE |
| T-002 | Motor `xReporte`: bloques de encabezado, párrafo y tabla para los 11 informes y el ejecutivo de 7 secciones | FR-002, FR-003, FR-021; AC-003, AC-014 | DONE |
| T-003 | Vista previa `xbInformes` con `tbl` y tope de 50 filas | FR-004, NFR-006; AC-004 | DONE |
| T-004 | Barra de filtros `xFiltrosHTML` + `xBindFiltros` y conjunto filtrado `xRange` | FR-005, FR-006; AC-005, AC-006 | DONE |
| T-005 | Catálogos vigentes y grupos históricos: `selProgramas`, `selFacultades`, `selCategorias`, `selServicios`, `datosHist`, `cambiaSel` | FR-007, FR-008, FR-009; AC-007, AC-008, AC-009 | DONE (verificado con t22) |
| T-006 | Facultad canónica en el filtro: `facCanon` + envoltorio de `xRange` | FR-010; AC-010 | DONE (verificado con t22, t23) |
| T-007 | PDF: nombres completos de los filtros (`etiquetaFiltro` + envoltorio de `xPDF`) y encabezado que no se desborda | FR-011, FR-012, FR-013, NFR-007; AC-011, AC-012, AC-013 | DONE (verificado con t24 y la captura `informe-pdf-pagina1.png`) |
| T-008 | Exportación a Excel (hojas únicas), CSV propio y hoja «Resumen ejecutivo» | FR-014, FR-015, FR-016, FR-017 | DONE (sin evidencia: AC-015, AC-016 por verificar) |
| T-009 | Entrega por `S.downloads`, control de librerías ausentes y auditoría de la descarga | FR-018, FR-019, FR-020; AC-017, AC-018, AC-019 | DONE (sin evidencia) |
| T-010 | Corregir el «Análisis de comentarios» para que respete los filtros del informe | FR-022; AC-020 | BLOCKED (Q-017) |
| T-011 | Decidir qué hacer con los radicados y los nombres de responsables en informes rotulados «sin información personal», o ajustar el rótulo | NFR-001; AC-021 | BLOCKED (PENDIENTE, sin Q asignada) |
| T-012 | Definir y aplicar un umbral mínimo de respuestas por grupo para evitar reidentificación | NFR-002; AC-022 | BLOCKED (PENDIENTE, sin Q asignada) |
| T-013 | Automatizar TC-001…TC-013 como suite de regresión versionada, sin rutas de la sesión | AC-001…AC-013 | TODO |
| T-014 | Verificar Excel y CSV abriendo el archivo generado (hojas, BOM, comillas) y la entrada de auditoría | AC-015…AC-019 | TODO |
| T-015 | Unificar el catálogo de programas y facultades para poder retirar `facCanon` y `FACS` | FR-010; TD-001, Q-020 | BLOCKED (Q-020) |
| T-016 | Definir la métrica de generación (tiempo y tamaño del PDF con el periodo más largo) y medirla | NFR-008 | TODO |
| T-017 | Añadir SRI o alojar localmente jsPDF, AutoTable y SheetJS | NFR-005; SEC-05 | TODO |
| T-018 | Revisar con el CRAI el contenido de los 11 informes y obtener la aprobación formal | FR-002, FR-003 | TODO |
