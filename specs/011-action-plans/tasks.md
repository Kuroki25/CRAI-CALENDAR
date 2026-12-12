# Spec 011 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo (reconstruido del código de `modulos.js`, líneas 629–643, y de `TABS.push` en la línea 25).
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una decisión del CRAI o de una pregunta abierta.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Registrar la pestaña `xplanes` en `TABS` con sus cuatro roles, el texto guía `XLEAD.xplanes` y el botón `#xpNew` en `xTools` | FR-001, AC-001 | DONE |
| T-002 | `XPEST` y el formulario de hallazgo (`xHallazgoForm`) con indicador, servicio, hallazgo y oportunidad de mejora; alta con `creado` y `por`; edición del mismo documento | FR-002, FR-004, AC-002, AC-004 | DONE |
| T-003 | Formulario de acción (`xAccionForm`): nueve campos, estado inicial Pendiente, validación de fechas y acumulación de archivos de evidencia | FR-003, FR-005, FR-010, AC-003, AC-005, AC-008 | DONE |
| T-004 | Render `xbPlanes`: cinco indicadores, avance por hallazgo, tabla de acciones, marca «Vencida» y estados vacíos | FR-006, FR-007, NFR-002, NFR-005, AC-006, AC-007, AC-011 | DONE |
| T-005 | Panel «Hallazgos sugeridos por los datos» con precarga del formulario y descarte de los ya registrados | FR-008, FR-009, AC-009, AC-010 | DONE |
| T-006 | Registrar en auditoría las cuatro acciones del módulo | FR-011, AC-012 | DONE |
| T-007 | Suscripción a `planes` en `xInit` y repintado por `schedule` | FR-012, NFR-001 | DONE |
| T-008 | Automatizar TC-001…TC-012 como suite versionada y guardar la evidencia en `specs/011-action-plans/evidence/` | AC-001…AC-012 | TODO |
| T-009 | Definir con el CRAI las metas institucionales y el criterio de hallazgo; actualizar FR-009 y los umbrales de FR-008 si cambian | FR-008, FR-009 | BLOCKED (Q-012) |
| T-010 | Decidir si el vencimiento de una acción genera recordatorio o alerta y a quién; si se aprueba, especificar el mecanismo (cola de correos, ADR-008) y extender el SQL | FR-007 | BLOCKED (PENDIENTE sin Q asignada) |
| T-011 | Decidir si la pestaña necesita permisos diferenciados (proponer frente a aprobar) y si se habilita el retiro lógico de hallazgos y acciones | FR-001, NFR-001 | BLOCKED (PENDIENTE sin Q asignada) |
| T-012 | Dar filtros propios a la pestaña o aislarla de `S.x.d`, y hacer real la ventana de 12 meses en la parte de comentarios de `sug` | FR-008, AC-009 | TODO |
| T-013 | Corregir el enlace de evidencia `/_blob/<id>` en el paquete local y revisar el `accept="image/*"` del adjunto de la acción | FR-010, AC-008 | TODO |
| T-014 | Alinear `hallazgos` y `acciones_mejora` con lo implementado (autor del hallazgo, marca de actualización de la acción, borrado lógico) | NFR-006 | TODO |
| T-015 | Pruebas unitarias de los cálculos puros de cumplimiento, avance y vencimiento, y del armado de `sug` | FR-006, FR-007, FR-008, AC-006, AC-007 | TODO |
| T-016 | Auditoría de accesibilidad de la pestaña y del diálogo `openForm` (foco devuelto, etiquetas, 390 px) | NFR-005, AC-013 | TODO |
| T-017 | Confirmar con el CRAI que «Responsable» se diligencia con cargos o áreas y no con nombres de personas (Ley 1581) | NFR-003, AC-014 | BLOCKED (decisión) |
