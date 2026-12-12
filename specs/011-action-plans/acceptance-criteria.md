# Spec 011 · Criterios de aceptación

> Formato Dado / Cuando / Entonces. Estado de verificación:
> - **VERIFIED (prototipo)**: con evidencia reproducible en `references/verification-evidence/`.
> - **No verificado**: implementado, sin evidencia conservada.
>
> **Ningún AC de esta spec tiene evidencia.** F-13 figura como «Reportada» en [../../docs/product/project-status.md](../../docs/product/project-status.md) y ninguno de los scripts t1…t28 entra en la pestaña `xplanes`. Los casos de prueba están en [test-cases.md](test-cases.md).

| ID | FR | Criterio | Verificación |
|---|---|---|---|
| AC-001 | FR-001 | **Dado** un usuario con rol `analista` o `responsable`, **cuando** abre Administración, **entonces** en el grupo «Experiencia del usuario» ve «Planes de acción» y, al abrirla, el texto guía «Hallazgos conectados con acciones de mejora, responsables, metas y evidencias.» y el botón «Nuevo hallazgo» | No verificado |
| AC-002 | FR-002 | **Dado** la pestaña sin hallazgos, **cuando** pulso «Nuevo hallazgo», dejo «Hallazgo» vacío y guardo, **entonces** el diálogo muestra «Completa el campo Hallazgo.» y no se crea nada; **cuando** completo indicador, hallazgo y oportunidad y guardo, **entonces** aparece «Hallazgo guardado.» y el documento nuevo en `planes` trae `creado` y `por` | No verificado |
| AC-003 | FR-003, FR-004 | **Dado** un hallazgo registrado, **cuando** pulso «Agregar acción», **entonces** el campo «Estado» viene en «Pendiente» y «Fecha de inicio» en hoy; **cuando** guardo dos acciones seguidas, **entonces** las dos quedan en `acciones` del mismo documento y la tabla las lista sin perder la primera | No verificado |
| AC-004 | FR-004 | **Dado** el formulario de acción, **entonces** el desplegable «Estado» ofrece exactamente Pendiente, En ejecución, Finalizado y En seguimiento, y ninguna otra opción | No verificado |
| AC-005 | FR-005 | **Dado** una acción con inicio 2027-03-10, **cuando** pongo la fecha límite en 2027-03-01 y guardo, **entonces** el diálogo muestra «La fecha límite es anterior al inicio.», el diálogo no se cierra y la acción no se guarda | No verificado |
| AC-006 | FR-006 | **Dado** un hallazgo con 4 acciones y 1 en estado Finalizado, **entonces** el indicador «Cumplimiento» dice 25 %, el indicador «Acciones» dice 4 y la línea del hallazgo dice «Avance 25%» | No verificado |
| AC-007 | FR-007 | **Dado** una acción en estado En ejecución con fecha límite de ayer, **entonces** su celda de «Límite» muestra «Vencida» en texto y el indicador «Vencidas» la cuenta; **y** al cambiarla a Finalizado la marca y el conteo desaparecen | No verificado |
| AC-008 | FR-010 | **Dado** una acción guardada con un archivo de evidencia, **cuando** le agrego un segundo archivo con «Actualizar», **entonces** la columna «Evidencias y resultado» muestra «Evidencia 1» y «Evidencia 2» y el primer archivo no se pierde | No verificado |
| AC-009 | FR-008 | **Dado** un servicio con 3 o más respuestas completas y CSAT inferior a 70 % en los últimos 12 meses, **entonces** el panel «Hallazgos sugeridos por los datos» propone un hallazgo con el nombre del servicio, su porcentaje y su número de respuestas, y la nota explica los criterios | No verificado |
| AC-010 | FR-009 | **Dado** una sugerencia visible, **cuando** pulso «Registrar hallazgo», **entonces** se abre «Nuevo hallazgo» con el indicador, el texto y —si la sugerencia es por servicio— el servicio precargados, y «Oportunidad de mejora» vacío; **y** si cancelo, no se crea ningún documento; **y** si guardo sin cambiar el texto, la sugerencia desaparece del panel | No verificado |
| AC-011 | FR-006 | **Dado** la pestaña sin ningún hallazgo, **entonces** muestra «Aún no hay hallazgos registrados» con «Registra un hallazgo y asocia una o varias acciones de mejora.»; **y** un hallazgo sin acciones muestra «Sin acciones: agrega la primera.» | No verificado |
| AC-012 | FR-011 | **Dado** un editor que registra un hallazgo y luego crea una acción, **entonces** `auditoria/{hoy}` contiene una entrada «Registró hallazgo» y otra «Creó acción de mejora», cada una con su rol y los primeros 80 caracteres del texto | No verificado |
| AC-013 | NFR-005 | **Dado** la pestaña en 390 px de ancho, **entonces** la página no desplaza horizontalmente, la tabla se desplaza dentro de su caja y el diálogo de formulario devuelve el foco al botón de origen al cerrarse | No verificado (sin auditoría) |
| AC-014 | NFR-001, NFR-003 | **Dado** un usuario sin permiso de edición, **entonces** no ve la pestaña «Planes de acción» ni puede leer `planes`; **y** ninguna vista de la pestaña muestra nombre, correo o identificación de un usuario que respondió una encuesta o radicó un caso | No verificado |
