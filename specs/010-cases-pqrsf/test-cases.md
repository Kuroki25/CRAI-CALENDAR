# Spec 010 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/plataforma/index.html` y `demo/index.html` por `file://`, con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13. El prototipo modular se sirve en el puerto 8765 (como t5). Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real y datos **ficticios** («Estudiante de prueba», `prueba@ejemplo.test`). Nunca datos personales reales; nunca la base de la versión publicada.
>
> Selectores reales verificados por grep en `modulos.js`:
> - solicitud: `#xsol`, `#xcf`, `#xce`, `input[name="xident"]`, `#xanon`, `.xid`, `#xcN`, `#xcM`, `#xcT`, `#xcS`, `#xcK`, `#xcD`, `#xcX`, `#xcA`, `#xcL`, `#xcR`, `#xcGo`, `.okbox .code`;
> - seguimiento: `#xmis`, `[data-c]`, `.xcase`, `#xdet`, `#xdi`, `#xdt`, `#xda`, `#xur`, `#xurT`, `#xurA`, `#xurRev`, `#xusat`, `input[name="xsat"]`, `.tl`, `.st`;
> - personal: `#xcq`, `#xct`, `#xcs`, `#xce2`, `#xcd`, `#xch`, `#xcv`, `[data-co]`, `#xsB`, `#xsi`, `#xst`, `#xsa`, `#xsE`, `#xsEg`, `#xsR`, `#xsRg`, `#xsM`, `#xsA`, `#xsI`, `#xsMg`, `#xsN`, `#xsNg`, `#xsL`, `#xsLm`, `#xsLg`, `#xsS`, `#xsSg`, `#xsC`, `#xsCg`;
> - correo y escalamiento: `#xcfE`, `#xal`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Abrir `#experiencia`; pulsar «Cuéntanos cómo podemos mejorar» | La URL pasa a `#solicitud` y existe `#xcf`; la barra tiene «Tu experiencia» y «Mis solicitudes» | — |
| TC-002 | AC-002 | Abrir `#solicitud` en plataforma y en demo; recoger `pageerror` | Existen `#xcN`, `#xcM`, `#xcT`, `#xcS`, `#xcK`, `#xcD`, `#xcX`, `#xcA`, `#xcL`, `#xcR` y `#xcGo`; sin errores de página | t5, t6, t7 (parcial: solo asertan `#xcS` y la ausencia de errores) |
| TC-003 | AC-003 | Guardar en el navegador el catálogo anterior (reactivar `s-capbd`, `sc-coe`, renombrar `sc-cul`), recargar y abrir `#solicitud`; leer los `optgroup` de `#xcS` | Las categorías y los servicios son los vigentes de PDR-010: sin «Comunicación oral y escrita» y con «Break Cultural»; los retirados quedan inactivos, no borrados | t5, t6, t7 |
| TC-004 | AC-004 | Leer las opciones de `#xcK` en `#solicitud`; repetir entrando por «Reportar falla del equipo» de Mis reservas | Seis opciones de `CASO_TIPOS` sin «Petición»; por la vía del equipo aparece además «Solicitud de mantenimiento» preseleccionada | — |
| TC-005 | AC-005 | Marcar `input[name="xident"][value="no"]`; completar servicio, tipo y una descripción de 20 caracteres; enviar; leer el caso en la base | `.xid` ocultos y `#xanon` visible; el caso tiene `anonimo:true`, `nombre:''`, `correo:''`, `programa:''`, `facultad:''` | — |
| TC-006 | AC-006 | Identificado, enviar `#xcf` vacío | `#xce` lista los seis mensajes esperados; el número de casos no cambia | — |
| TC-007 | AC-007 | Adjuntar un `.txt` en `#xcA` y enviar; repetir con un PNG de más de 5 MB | Mensajes «El adjunto debe ser PDF, JPG o PNG.» y «El adjunto supera 5 MB.»; sin caso creado | — |
| TC-008 | AC-008 | Enviar dos solicitudes válidas seguidas; leer `contadores/casos-AAAA` y los dos casos | Radicados `CRAI-AAAA-NNNNN` consecutivos; `n` incrementado en 2; ambos con `estado:'recibido'`, `nivel:1` y el evento del sistema «Caso recibido. Estado: Recibido.» | — |
| TC-009 | AC-009 | Enviar una solicitud válida con `correoEstado` distinto de `activo` | `.okbox .code` muestra el radicado; el texto incluye «Recibido» y el aviso de que la notificación quedó en la cola de envío del CRAI | — |
| TC-010 | AC-010 | Como admin, abrir un caso con `[data-co]`; elegir «Resuelto» en `#xsE` y pulsar `#xsEg` | Aviso «Usa Registrar solución o Cerrar caso para dejar constancia.»; el estado del caso no cambia | — |
| TC-011 | AC-011 | Dejar un caso en `requiere_info` (marcar `#xsI` al responder); como usuario, escribir en `#xurT` y enviar `#xur` | El número de casos propios no cambia; la `.tl` del mismo radicado tiene el mensaje nuevo; el estado pasa a «Pendiente de revisión» | — |
| TC-012 | AC-012 | Guardar una nota en `#xsN` con `#xsNg`; comparar `#xst` (personal) con `#xdt` (usuario) | La nota aparece solo en `#xst`, rotulada «Nota interna (no visible para el usuario)» | — |
| TC-013 | AC-013 | Crear dos casos; abrir `#mis-solicitudes` | `#xmis` lista dos `.xcase` ordenadas por última actualización, con radicado, tipo, servicio, `.st` y fecha; tras una respuesta del CRAI, la insignia «Nuevo» | — |
| TC-014 | AC-014 | Registrar la solución con `#xsS` y `#xsSg`; como usuario, pulsar `#xurRev` y escribir el motivo | El caso vuelve a «Pendiente de revisión» con `solicitudRevision:true`; la tabla del personal muestra «Revisión solicitada» | — |
| TC-015 | AC-015 | Con el caso resuelto, marcar una opción de `input[name="xsat"]` y enviar `#xusat` | `satisfaccionCierre` guardado; `#xusat` ya no se pinta; la `.tl` registra la calificación | — |
| TC-016 | AC-016 | Como dueño, abrir `#caso-<radicado>`; repetir con una sesión del personal | Dueño: `#mis-solicitudes` con ese caso abierto. Personal: Administración › Quejas y solicitudes con el detalle `#xsi` | — |
| TC-017 | AC-017 | Con rol responsable y un caso asignado a otra persona, abrir «Quejas y solicitudes» | Aviso «Ves los casos que tienes asignados.»; la tabla solo trae los casos propios | — |
| TC-018 | AC-018 | Escribir un radicado en `#xcq`; luego limpiarlo y marcar `#xcv` | La tabla se reduce al caso buscado; con `#xcv` solo quedan los vencidos (ninguno si no hay horas configuradas) | — |
| TC-019 | AC-019 | Elegir una persona en `#xsR` y pulsar `#xsRg` | Estado «Asignado a responsable»; `casosInternos/{radicado}.responsableUid` fijado; la línea de tiempo del usuario dice «Tu caso fue asignado a un responsable del CRAI.» | — |
| TC-020 | AC-020 | Con el caso en nivel 1, leer las opciones de `#xsL`; escribir el motivo en `#xsLm` y pulsar `#xsLg` | Solo niveles 2 y 3 (con «(sin correo configurado)» si falta); tras escalar: estado «Escalado», `nivel:2`, `nivelDesde` nuevo y nota interna con el motivo | — |
| TC-021 | AC-021 | Con `niveles[0].horas` nulo, leer la columna «Vence»; configurar 4 horas en `#xcfE` y volver | Primero «Sin tiempo objetivo» y ningún caso vencido; después, vencimiento igual a `nivelDesde + 4 h` | — |
| TC-022 | AC-022 | Con un caso vencido, pulsar `#xal` dos veces | La primera vez se encolan las alertas y se registra `alertas[nivel]`; la segunda, el botón queda deshabilitado y no se agregan registros | — |
| TC-023 | AC-023 | Tras crear un caso y responderlo, abrir «Correo y escalamiento» | La cola lista los eventos `nueva_solicitud`, `confirmacion_usuario` y `respuesta` con asunto, cuerpo y estado «En cola (SMTP no configurado)»; ninguno «Enviado» | — |
| TC-024 | AC-024 | Responder con `#xsMg` a un caso anónimo y a uno sin autorización de respuesta | No se agregan registros de cola dirigidos al usuario; `#xsa` muestra el aviso correspondiente | — |
| TC-025 | AC-025 | En `#xcfE`, guardar buzón, URL `http://…` y horas por nivel | La URL sin `https://` se rechaza con «La URL debe comenzar por https://»; con `https://`, los valores quedan en `cfg/experiencia` y se ven en el panel | — |
| TC-026 | AC-026 | Responder una encuesta con una pregunta `abreCaso` marcada «Sí» | Al terminar se pinta `#xsol` con el formulario precargado (servicio, texto y tipo «Queja»); el caso creado muestra «Origen» en `#xsi` | — |
| TC-027 | AC-027 | Ejecutar cambio de estado, asignación, respuesta, escalamiento, solución y cierre; abrir la auditoría | Un registro por acción, con el radicado | — |
| TC-028 | AC-028 | Dos contextos de navegador sobre la misma base crean un caso a la vez | Radicados distintos; además, documentar que `contadores` es escribible por el usuario (SEC-03) | — (no reproducible con `localStorage` aislado) |
| TC-029 | AC-029 | axe-core sobre `#solicitud` y `#mis-solicitudes`; recorrido con teclado | Sin violaciones serias de WCAG A/AA; `#xce` con `role="alert"`; `.xcase` seleccionada con `aria-pressed="true"` | — |
| TC-030 | AC-030 | iPhone 13: abrir `#solicitud`, `#mis-solicitudes` y la tabla de casos | `document.scrollWidth ≤ window.innerWidth` en las tres pantallas | — |

## Regresión

La suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos) **no incluye hoy ningún escenario de casos**. Se propone al CRAI incorporar: TC-003 (listas vigentes de «Servicio relacionado», ya cubierto por t5 a t7), TC-008 (radicado consecutivo y estado inicial), TC-011 (responder no crea un caso nuevo), TC-012 (nota interna nunca visible al usuario), TC-023 (nada se marca como enviado) y TC-024 (sin correo sin autorización).
