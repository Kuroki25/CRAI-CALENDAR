# 030 · Casos de prueba (planificados)

**Ninguno se ha ejecutado.** No hay implementación. Selectores: **por definir en la implementación** (constitución, art. 16). Herramientas propuestas en ADR-020: Vitest (frontend), Jest (backend), Playwright (recorridos), axe-core (accesibilidad) y una herramienta de carga por elegir.

**Entorno:** el que se acuerde en Q-076. **Datos:** ficticios y rotulados; para volumen, un generador con el tamaño de Q-075.

| ID | AC | Nivel | Caso | Resultado esperado |
|---|---|---|---|---|
| TC-001 | AC-001, AC-011 | Integración (API) | Sembrar actividades en 24 meses; pedir la semana actual | Respuesta solo con la semana; tamaño independiente del histórico |
| TC-002 | AC-002 | Recorrido | Filtrar por área y avanzar dos semanas | Filtro conservado; conteo anunciado (`aria-live`) |
| TC-003 | AC-003 | Recorrido | Cancelar una actividad publicada y abrir su detalle como público | Texto «Cancelada» y fecha del cambio |
| TC-004 | AC-004 | Recorrido (celular 390 px) | Abrir el calendario | Vista de agenda; `scrollWidth` igual al ancho de la ventana |
| TC-005 | AC-005 | Recorrido | Crear en borrador, comprobar que no es pública, publicar | Visible solo después de publicar |
| TC-006 | AC-006 | Integración (API) | Llamar a crear, editar, publicar y cancelar con un usuario sin rol | Acceso denegado en las cuatro; datos sin cambios |
| TC-007 | AC-007 | Integración (API) | Cambiar el estado y luego intentar modificar el registro de auditoría | Registro completo; modificación rechazada |
| TC-008 | AC-008 | Recorrido | Guardar con un campo inválido; simular corte de red y reintentar | Error junto al campo, foco en él, datos conservados |
| TC-009 | AC-009 | Componente (frontend) | Simular respuesta lenta, vacía y con error | Carga, vacío y error con «Reintentar» |
| TC-010 | AC-010 | Recorrido (dos contextos) | Dos sesiones editan la misma actividad y guardan en orden | Segunda recibe conflicto; ningún cambio perdido |
| TC-011 | AC-012 | Recorrido | Listado con más elementos que una página | Paginación operable con teclado |
| TC-012 | AC-013 | Integración | Forzar un error de servidor | Error registrado con identificador y sin datos personales |
| TC-013 | AC-014 | Operación | Restaurar el último respaldo en un entorno de prueba | Datos coinciden; tiempo registrado |
| TC-014 | AC-015 | Accesibilidad | Recorrido con teclado y axe-core en calendario, detalle y formulario | Sin violaciones serias o críticas; foco correcto |
| TC-015 | AC-016 | Recorrido + revisión | Escritorio y celular en claro y oscuro | Sin desplazamiento horizontal; identidad sin cambios no aprobados |
| TC-016 | AC-017 | Rendimiento | Medir la primera vista útil según la definición de Q-076 | ≤ 2,5 s (meta) |
| TC-017 | AC-018 | Rendimiento (API) | Medir el p95 de las operaciones acordadas | < 500 ms (meta) |
| TC-018 | AC-019 | Carga | Escalones de 100, 500 y 1.000 concurrentes con pausas y acciones realistas | Informe por escalón; primer cuello de botella identificado |
