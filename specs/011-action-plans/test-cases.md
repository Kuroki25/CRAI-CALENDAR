# Spec 011 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://`, con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13 emulado. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos). La ruta es `#admin` y la pestaña, `xplanes`; con el runtime local el rol efectivo es `superadmin`, así que los casos de rol (TC-012) requieren forzar `S.col.roles` o la versión publicada.
>
> **Datos:** catálogo real y datos **ficticios** de la demo (`planes/demo-p1`, `demo-p2` y `demo-p3`, con responsables «Soporte técnico», «Coordinación CRAI» y «Comunicaciones CRAI»). Nunca datos personales reales. Antes de cada caso que cuente hallazgos, restablecer la demo.
>
> **Selectores reales, verificados por grep sobre `js/base.js` y `js/modulos.js`:**
> - navegación: `#snav`, `[data-t="xplanes"]`, `#atools`, `#abody`;
> - pestaña: `#xpNew`, `.kpi`, `.kpi b`, `.state-line`, `[data-sg]`, `[data-ph]`, `[data-pa]`, `[data-pe]` (valor `"<planId>|<accionId>"`), `.tbl table`, `.att`, `.empty`;
> - diálogo `openForm`: `#dlg`, `#gform`, `#gs`, `#gc`, `#gx`, `#gerr`, `.err`;
> - campos con `id` (textarea y select): `#ff_indicador`, `#ff_servicioId`, `#ff_hallazgo`, `#ff_oportunidad`, `#ff_accion`, `#ff_estado`, `#ff_evidencias`, `#ff_resultado`;
> - campos **sin `id`**, solo por `name` (`fieldHTML` no lo asigna a `input` de texto, fecha ni archivo): `input[name="responsable"]`, `input[name="inicio"]`, `input[name="limite"]`, `input[name="meta"]`, `input[name="archivo"]`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Abrir `#admin`; en `#snav` pulsar `[data-t="xplanes"]` | `#atools` muestra el título «Planes de acción», el `.lead` «Hallazgos conectados con acciones de mejora, responsables, metas y evidencias.» y `#xpNew`; `#abody` lista los hallazgos | — |
| TC-002 | AC-002 | Pulsar `#xpNew`; elegir un valor en `#ff_indicador`; dejar `#ff_hallazgo` vacío; pulsar `#gs` | `#gerr` contiene `.err` con «Completa el campo Hallazgo.»; `#dlg` sigue abierto; `C('planes').length` sin cambio | — |
| TC-003 | AC-002 | En el mismo diálogo, escribir «Prueba ficticia: faltan tomas de corriente en el piso 3» en `#ff_hallazgo` y un texto en `#ff_oportunidad`; pulsar `#gs` | Aviso «Hallazgo guardado.»; `#dlg` cerrado; el documento nuevo de `planes` tiene `indicador`, `hallazgo`, `oportunidad`, `acciones:{}`, `creado` y `por`; `.kpi` «Hallazgos» aumenta en 1 | — |
| TC-004 | AC-003, AC-004 | En el hallazgo creado, pulsar su `[data-pa]`; leer `#ff_estado` e `input[name="inicio"]` | `#ff_estado` tiene cuatro opciones además de «Selecciona»: Pendiente, En ejecución, Finalizado y En seguimiento, con «Pendiente» seleccionada; `input[name="inicio"]` trae la fecha de hoy | — |
| TC-005 | AC-005 | Completar `#ff_accion`, `input[name="responsable"]` = «Coordinación CRAI», `input[name="meta"]`; poner `inicio` = hoy + 10 días y `limite` = hoy + 1 día; pulsar `#gs` | `#gerr` muestra «La fecha límite es anterior al inicio.»; el diálogo no se cierra; `acciones` sigue vacío | — |
| TC-006 | AC-003 | Corregir la fecha límite a hoy + 30 días y guardar; repetir con una segunda acción | Aviso «Acción guardada.» las dos veces; `Object.keys(plan.acciones).length === 2`; `.tbl table` del hallazgo tiene 2 filas y los encabezados Acción, Responsable, Inicio, Límite, Meta, Estado y «Evidencias y resultado» | — |
| TC-007 | AC-006 | Sobre un hallazgo con 4 acciones (datos de prueba) y 1 en «Finalizado», leer los `.kpi` y la línea del hallazgo | El `.kpi` «Cumplimiento» dice «25%» y «Acciones» dice «4»; la nota del hallazgo incluye «Avance 25%» | — |
| TC-008 | AC-007 | Dejar una acción en «En ejecución» con `limite` = ayer; recargar la pestaña; luego cambiarla a «Finalizado» con `[data-pe]` | Primero: la celda «Límite» incluye «Vencida» y el `.kpi` «Vencidas» es 1. Después: no aparece «Vencida» y el `.kpi` «Vencidas» vuelve a 0 | — |
| TC-009 | AC-008 | Abrir `[data-pe]` de una acción con una evidencia ya cargada; adjuntar un segundo archivo en `input[name="archivo"]`; guardar | La celda «Evidencias y resultado» muestra dos `.att` con los textos «Evidencia 1» y «Evidencia 2»; `accion.archivos` tiene 2 elementos con `id` y `t`. **Nota:** el `href` apunta a `/_blob/<id>` y en el paquete por `file://` no resuelve (defecto registrado en [plan.md](plan.md)) | — |
| TC-010 | AC-009 | Con los datos de la demo, abrir la pestaña y leer el panel de sugerencias | Existe un `.panel` con «Hallazgos sugeridos por los datos», la nota «Calculados con los últimos 12 meses: servicios con satisfacción inferior a 70 % (3 o más respuestas) y temas con 3 o más comentarios de mejora.» y una `.state-line` por sugerencia con su `[data-sg]` «Registrar hallazgo» | — |
| TC-011 | AC-010 | Pulsar el `[data-sg]` de una sugerencia **por servicio** (las de tema no traen servicio); leer el formulario; pulsar `#gc`; volver a pulsar el mismo `[data-sg]` y guardar sin editar el texto | Al abrir: `#ff_indicador` y `#ff_servicioId` precargados, `#ff_hallazgo` con el texto de la sugerencia y `#ff_oportunidad` vacío. Al cancelar: `C('planes').length` sin cambio. Al guardar: esa sugerencia ya no aparece en el panel | — |
| TC-012 | AC-011 | Con la demo restablecida y los tres planes borrados, abrir la pestaña; luego crear un hallazgo sin acciones | Primero: `.empty` con «Aún no hay hallazgos registrados» y «Registra un hallazgo y asocia una o varias acciones de mejora.». Después: el hallazgo muestra `.empty` con «Sin acciones: agrega la primera.» | — |
| TC-013 | AC-012 | Registrar un hallazgo y crear una acción; leer `auditoria/{hoy}` | `entradas` contiene una con `accion = 'Registró hallazgo'` y otra con `accion = 'Creó acción de mejora'`, cada una con `uid`, `rol` y `detalle` de 80 caracteres como máximo | — |
| TC-014 | AC-013 | Abrir la pestaña en iPhone 13; abrir `#xpNew` y cerrarlo con `#gx` | `document.scrollingElement.scrollWidth <= window.innerWidth`; `.tbl` se desplaza dentro de su caja; al cerrar el diálogo, `document.activeElement` es `#xpNew` | — |
| TC-015 | AC-014 | Forzar un rol sin edición (`S.edit = false`) y abrir `#admin`; luego revisar toda la pestaña con los datos de la demo | Sin edición: el panel muestra «Esta sección es para el equipo CRAI…» y `[data-t="xplanes"]` no existe. Con edición: ninguna celda de la pestaña contiene nombres, correos ni códigos de usuarios de encuestas o casos | — |

## Regresión

Ninguno de estos casos está hoy en la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos), porque F-13 no tiene scripts conservados. Candidatos a incorporarse cuando se automaticen (T-008): **TC-003, TC-005, TC-006, TC-008 y TC-011**, por ser los que cubren la escritura en `planes`, la única validación de negocio del módulo (FR-005), la fusión de acciones y la frontera entre sugerir y registrar (FR-009).
