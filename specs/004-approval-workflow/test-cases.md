# Spec 004 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` (y `plataforma/index.html` para los casos de historial) por `file://`, con Playwright sobre Chromium, CDN y fuentes externas bloqueadas, escritorio de 1366 × 900 e iPhone 13 emulado. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Acceso del personal:** en el runtime local `user.isOwner()` y `user.canEdit()` devuelven verdadero, así que la sesión es superadministrador y la pestaña «Solicitudes pendientes» está visible. Para ver la vista de usuario se usa `S.demoVista='usuario'`.
>
> **Atención (afecta TC-008 y TC-009):** en `demo/` y en `prototipo-unificado/`, `base.js` fuerza `S.uid=DEMO_UID` (`'demo-estudiante'`), de modo que el personal y el solicitante comparten uid y la entrada de historial queda como `por:'usuario'`. La aserción sobre `por: 'Superadministrador'` solo es válida en `plataforma/`, que usa el uid real.
>
> **Datos:** catálogo real (`c-sala-cap` 1 recurso, `c-digicampus` 2) y datos **ficticios**. El sembrado de la demo ya incluye una solicitud pendiente fija en `r-dc-301` de 540 a 660 min (09:00 a 11:00). Perfil ficticio para los casos nuevos: nombre «Usuaria de prueba CRAI», identificación `100000000`, correo `prueba.crai@example.org`, tipo Estudiante. Nunca datos personales reales.
>
> Selectores reales verificados por grep sobre `js/base.js`, `js/unificado.js` y `css/`:
> - búsqueda y etiquetas: `#ufTipo`, `.u-go`, `#qresB`, `#qresM`, `.tag-ap`;
> - formulario: `#drawer`, `#rform`, `#dmsg`, `#rgo`, `#rerr`, `#pNom`, `#pCod`, `#pTipo`, `#pMail`, `#pProg`, `#rPers`, `#rMot`, `#pLey`;
> - confirmación: `.okbox`, `.code`, `.st-pendiente`, `#cqr` (solo en `confirmada`);
> - grilla y leyenda: `#grid`, `#ugrid`, `.c-pend`, `.legend`;
> - Mis reservas: `#mislist`, `.ritem`, `.st-confirmada`, `.st-rechazada`, `[data-cancel]`;
> - administración: `#snav button[data-t="solicitudes"]`, `.badge`, `#atools`, `#abody`, `[data-ap]`, `[data-rj]`, `#dlg`, `#cdTxt`, `#toast`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001, AC-003, AC-006 | Abrir `#inicio`; elegir `c-digicampus` en `#ufTipo`; pulsar `.u-go`; seleccionar un recurso libre; aceptar las recomendaciones; completar el formulario con el perfil ficticio y confirmar | La fila de resultados tiene `.tag-ap` «Requiere aprobación»; `#dmsg` dice «Este recurso requiere aprobación del personal CRAI» y `#rgo` «Enviar solicitud»; el panel se titula «Solicitud recibida», no existe `#cqr`, hay `.st-pendiente`; el ítem de `S.mis[code]` tiene `estado:'pendiente'`, `codigo` con formato `CR-AAMMDD-XXXXX` y `historial[0].accion === 'Solicitud recibida'` | — |
| TC-002 | AC-002 | Repetir TC-001 con `c-cubiculo` | `#rgo` dice «Confirmar reserva»; la reserva queda `confirmada`; `#cqr` existe; la solicitud no aparece en «Solicitudes pendientes» | — |
| TC-003 | AC-004, AC-019 | Con la solicitud de TC-001 creada, abrir la grilla de esa fecha (`#grid` o `#ugrid`) | Las franjas del rango tienen `.c-pend`, `aria-label` que termina en «pendiente de aprobación» y atributo `disabled`; `.legend` incluye «Pendiente de aprobación»; `estadoRango` del recurso en ese rango no devuelve `'ok'` | — |
| TC-004 | AC-004 | Buscar `c-digicampus` para la fecha y el horario de la solicitud pendiente | El recurso no aparece como disponible; el indicador «Ocupados o pendientes» lo cuenta | — |
| TC-005 | AC-005 | Dos contextos de navegador sobre la misma base (versión publicada o backend): A deja una solicitud pendiente; B intenta reservar la misma franja y confirma | B recibe en `#rerr` «Otra persona acaba de reservar ese horario. Elige otra franja.» y no se crea la reserva | — (no reproducible con `localStorage` aislado) |
| TC-006 | AC-007 | Con un perfil Estudiante (máximo 2 por día) y una solicitud pendiente más una reserva confirmada el mismo día, intentar una tercera | `#rerr` incluye «Alcanzaste el máximo de 2 reservas por día para tu tipo de usuario.» | — |
| TC-007 | AC-008, AC-009 | Abrir `#admin`; leer `#snav`; abrir la pestaña `solicitudes`; repetir con `S.demoVista='usuario'` y con el rol `atencion` en `roles/{uid}` | Con admin o superadmin: `button[data-t="solicitudes"]` existe y su `.badge` muestra el número de pendientes; `#abody` lista la solicitud con su código, recurso, fecha, solicitante, personas y motivo, ordenada por fecha y hora. Con atención o usuario: no existe `button[data-t="solicitudes"]`. Sin pendientes: «No hay solicitudes pendientes.» | — |
| TC-008 | AC-010, AC-020 | En `solicitudes`, pulsar `[data-ap]` de la solicitud de TC-001 (doble clic rápido) | `#toast` dice «Reserva CR-… aprobada.»; el ítem queda `estado:'confirmada'`; todas las franjas de `ocupacion/{recursoId}__{fecha}` con ese `rid` tienen `estado:'reservado'`; el historial agrega «Reserva aprobada»; la auditoría del día tiene una entrada «Aprobó reserva» (una sola) con el rol | — |
| TC-009 | AC-011, AC-012, AC-013 | Crear otra solicitud; pulsar `[data-rj]`; en `#dlg` pulsar «Volver» (verificar que nada cambió); volver a pulsar `[data-rj]`, escribir en `#cdTxt` «Motivo de prueba: la sala está asignada a una capacitación» y confirmar. Repetir con `#cdTxt` vacío | Tras «Volver»: estado `pendiente`, franja aún tomada, sin entrada en auditoría. Tras confirmar: `#toast` «Solicitud CR-… rechazada.»; estado `rechazada` con `motivoRechazo` igual al texto; las franjas quedan libres (`stBase(...).st === 'ok'`); historial «Reserva rechazada»; auditoría «Rechazó reserva» con el motivo. Con el campo vacío: hoy se rechaza con `motivoRechazo:''` (comportamiento actual de FR-011) | — |
| TC-010 | AC-014 | Ir a `#mis-reservas` antes y después de aprobar y de rechazar | Antes: `.ritem` con `.st-pendiente` «Pendiente de aprobación» y sin QR. Aprobada: `.st-confirmada` y QR. Rechazada: aparece en «Historial» con `.st-rechazada` y el texto del motivo | — |
| TC-011 | AC-015 | Con una solicitud pendiente que empieza en más de 30 minutos, pulsar `[data-cancel]` y confirmar en `#dlg` | `#toast` «Reserva cancelada. El horario quedó libre.»; estado `cancelada`; franjas libres; historial «Cancelada por el usuario» | — |
| TC-012 | AC-016 | En «Calendario de reservas», pulsar una franja `.c-pend` | Se abre `#dlg` con el detalle de la reserva (recurso, horario, usuario, estado «Pendiente de aprobación») y solo los botones «Cancelar» y «Novedad»; no hay `[data-ap]` ni `[data-rj]` | — |
| TC-013 | AC-017 | Con `cfg/general.correo.estado = 'no_configurado'`, aprobar y rechazar observando la red y la base | Ninguna petición de red de correo; ninguna colección de cola recibe un documento nuevo por estos eventos; la confirmación del usuario mantiene el texto de `correoEstado()` | — |
| TC-014 | AC-018 | Con `S.demoVista='usuario'`, revisar la grilla, los resultados y la ficha del recurso con la franja pendiente | No aparece el nombre, la identificación, el correo ni el motivo del solicitante; solo «Pendiente de aprobación» | — |
| TC-015 | AC-021 | axe-core sobre `#admin` con la pestaña `solicitudes` y sobre `#dlg` abierto; recorrido con teclado | Sin violaciones serias de WCAG A/AA; el diálogo de rechazo es alcanzable con teclado y devuelve el foco al botón de origen al cerrarse | — |
| TC-016 | AC-003 | Abrir `#qresB` y las tarjetas de «Espacios por piso» | Sala de capacitaciones y Sala Digicampus muestran «con aprobación» en el menú y `.tag-ap` «Con aprobación» en la tarjeta de piso; su ficha dice «Requiere autorización del personal CRAI» | — |

## Regresión

TC-001, TC-003, TC-008, TC-009 y TC-010 forman el escenario **6** de la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos) («Capacitaciones o Digicampus → pendiente → aprobar o rechazar»), hoy `PENDING`. TC-011 complementa el escenario 5 (cancelación) para el estado `pendiente`.

Ninguno de estos casos tiene evidencia conservada: el único script que menciona `requiereAprobacion` es `t20.js`, y lo usa para **excluir** los recursos con aprobación.
