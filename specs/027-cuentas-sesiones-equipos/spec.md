# 027 · Cuentas, sesiones de uso de equipos y reporte de fallos

| | |
|---|---|
| **Estado de la spec** | `PENDING` · falta la aprobación del equipo, las reglas institucionales de sesión (Q-066) y la decisión de TI sobre el agente |
| **Implementación** | Sí, en `CRAI-App-Local/` (local, fuera de este repositorio); ver [../../docs/architecture/integrated-prototype.md](../../docs/architecture/integrated-prototype.md) |
| **Verificación** | `VERIFIED` (prototipo local): 150 pruebas en 9 suites, ver [acceptance-criteria.md](acceptance-criteria.md) y [evidence/](evidence/) |
| **Aprobación** | Pendiente |
| **Fuente** | Encargo del equipo «Completa la aplicación existente de Reservas y Calendario CRAI», secciones A–L, 2026-12-09/10; mensaje del equipo del 2026-12-10 («soluciona esos fallos, todo debe quedar bien»; autorización de nombres) |
| **Depende de** | 026 (fusión), ADR-005 (extender envolviendo) |

## Problema

Sobre la fusión de 026 seguían cuatro huecos:

1. **No había identidad.** Reserva arrancaba siempre como «Valentina», y el selector de
   vista de administración daba permisos a cualquiera.
2. **Los computadores no tenían control de uso**: nada medía el tiempo, ni impedía que dos
   personas los ocuparan, ni mostraba al personal cuáles estaban en uso o desconectados.
3. **Reportar un fallo de un equipo** exigía saber llegar al formulario y escribir el
   equipo a mano, sin validar el adjunto ni el código.
4. **Los datos de personas y servicios** estaban en dos sitios, con identificadores que
   cambiaban entre versiones.

## Alcance

**Cubre:** las secciones A a L del encargo, en el prototipo local.

**No cubre:**

- **SSO institucional.** No se inventó uno; las cuentas son de demostración y se rotulan así.
- **Bloquear el sistema operativo.** Una página web no puede; el simulador lo dice en
  pantalla. El agente real queda especificado en `CRAI-App-Local/CONTRATO-AGENTE.md`.
- **Elegir backend o stack** (ADR-006).
- **Editar las aplicaciones originales.** Todo envuelve desde `fusion/` (ADR-005); solo se
  añadieron etiquetas `<script>`.

## Requisitos funcionales

| ID | Requisito | Sección | Estado |
|---|---|---|---|
| FR-001 | Una sola fuente de datos de personas, áreas y servicios, con identificadores estables | A | Hecho |
| FR-002 | Migración desde versiones anteriores sin borrar ediciones ni reservas; retira solo lo sembrado sin uso | A | Hecho |
| FR-003 | Tres roles (usuario, funcionario, administrador) con permisos distintos | B | Hecho |
| FR-004 | Valentina deja de ser la identidad fija; cada cuenta ve solo lo suyo | B | Hecho |
| FR-005 | Ingreso que devuelve al destino; salida; vencimiento de la sesión en todas las pestañas | B | Hecho |
| FR-006 | El selector de vista de demostración no concede permisos | B | Hecho |
| FR-007 | Contraseñas nunca en claro (PBKDF2-SHA256, sal por cuenta); bloqueo tras intentos fallidos | B | Hecho |
| FR-008 | Sesión de uso por equipo con hora de fin fijada por el servicio, no por la pantalla | C | Simulado |
| FR-009 | Renovación atómica dentro de un umbral configurable, con rechazo explicado | C | Simulado |
| FR-010 | Una sesión por equipo y por persona; concurrencia entre pestañas resuelta | C | Simulado |
| FR-011 | Monitoreo para el personal: disponibilidad, estado operativo, conexión, sesión, reservas, fallos | C | Hecho |
| FR-012 | Un equipo sin conexión nunca se muestra como libre | C | Hecho |
| FR-013 | Pantalla de acceso del computador, rotulada como simulador, que no afirma bloquear | D | Simulado |
| FR-014 | Reporte de fallo reutilizando el formulario de solicitudes, con equipo y datos precargados | E | Hecho |
| FR-015 | Reporte anónimo sin datos personales; vínculo con la sesión solo visible al personal | E | Hecho |
| FR-016 | Adjunto validado por su contenido real (PDF, JPG, PNG) y tamaño | E | Hecho |
| FR-017 | Contradicción entre equipo elegido y código escrito o escaneado | E | Hecho |
| FR-018 | Cámara solo al pulsar; sin `BarcodeDetector`, se dice y se escribe a mano | E | Hecho |
| FR-019 | Sin duplicados por doble envío; número de radicado y seguimiento | E | Hecho |
| FR-020 | Un reporte no retira el equipo: lo decide el personal | E | Hecho |
| FR-021 | Directorio con indicadores calculados, búsqueda, invitación de un solo uso y activación | F | Hecho |
| FR-022 | Fotografías validadas; iniciales a quien no tiene | G | Hecho |
| FR-023 | Asesorías filtrables por área, servicio, persona y texto; una persona en varias áreas | H | Hecho |
| FR-024 | «CRAI Cultural» pasa a «BREAK cultural» sin cambiar identificadores | I | Hecho |
| FR-025 | Modo claro/oscuro sin opción «Sistema», en todas las pantallas nuevas | Encargo, restricciones | Hecho |
| FR-026 | Adjuntos de hasta 5 MB en el entorno local, como anuncia el formulario | E; mensaje 2026-12-10 | Hecho |
| FR-027 | Un adjunto de un caso se abre desde su enlace | E; mensaje 2026-12-10 | Hecho |
| FR-028 | La pantalla del equipo funciona aunque Reserva no se haya abierto antes en ese navegador | D; mensaje 2026-12-10 | Hecho |
| FR-029 | Un equipo con sesión activa está ocupado para Reserva: no se reserva encima | C | Hecho |
| FR-030 | Iniciar sesión sobre la reserva propia registra la llegada; terminarla, la salida y libera lo que sobra | C, BR de inasistencia (`procesarInasistencias`) | Hecho |
| FR-031 | Solo una reserva confirmada da el turno en el equipo | C | Hecho |
| FR-032 | El personal puede finalizar una sesión desde el monitoreo | C | Hecho |
| FR-033 | El personal que abre un enlace de administración entra en vista de administración | B | Hecho |

## Decisiones

- **D1. Identidad por cuenta, no por vista.** `S.uid`, `S.owner` y `S.edit` de Reserva se
  derivan de la cuenta abierta; asignarlos no surte efecto. Por eso un usuario no ve la
  administración aunque pulse el selector.
- **D2. El servicio de sesiones vive aparte** (`CRAI_USO`) y lee el inventario y las
  reservas de Reserva **sin duplicarlos**. Usa `navigator.locks` para que las operaciones
  sean atómicas entre pestañas, como lo serían en un servidor.
- **D3. Reporte sin cuenta.** Se asocia a la persona de la sesión de uso activa o, sin
  ella, a un buzón `publico-equipos`. La confirmación no promete «Mis solicitudes».
- **D4. Reglas de sesión como parámetros**, con valores de demostración rotulados, hasta
  que el CRAI fije las reales (Q-066).

## Verificación

Detalle por criterio en [acceptance-criteria.md](acceptance-criteria.md); casos y cómo
reejecutarlos en [test-cases.md](test-cases.md); salida completa en
[evidence/resultados.txt](evidence/resultados.txt).

| Suite | Cubre | Resultado |
|---|---|---|
| `probar_fusion.js` | Regresión de 026 | 19 de 19 |
| `probar_a.js` | A, H, I: migración, persistencia, filtros, renombre | 17 de 17 |
| `probar_f.js` | F, G: directorio, invitación, fotografías | 15 de 15 |
| `probar_b.js` | B: ingreso, permisos, separación de datos, vencimiento | 14 de 14 |
| `probar_bc.js` | B en el Calendario: cierre del panel, reserva con cuenta, invitación | 13 de 13 |
| `probar_cde.js` | C, D, E: sesión, renovación, concurrencia, conexión, monitoreo, reportes | 33 de 33 |
| `probar_g.js` | Correcciones del 2026-12-10, cámara y precarga del Calendario | 18 de 18 |
| `probar_tema.js`, `probar_tema_reserva.js` | Tema claro/oscuro y 390 px | 12 de 12 · 9 de 9 |

**Lo que las pruebas no demuestran:** la concurrencia se probó entre pestañas de un mismo
navegador, no entre computadores (no hay base compartida, Q-056). La cámara se probó con el
dispositivo de video falso de Chromium y un lector simulado; falta probarla con una
etiqueta física en un celular.

## Preguntas abiertas

- **Q-065** nombres completos de Alex, Nayive, Ulises, Yeimi e Irlendi.
- **Q-066** reglas institucionales de las sesiones de uso.
- **Q-067** grafía «BREAK cultural» frente a PDR-008/PDR-010.
- Siguen: Q-005 (ocho códigos de barras provisionales), Q-061 (fotografías), Q-062
  (resuelta en parte: nombres autorizados el 2026-12-10; falta la de las fotografías),
  Q-063 (servidor de correo).

## Defectos corregidos el 2026-12-10

| Defecto | Causa | Corrección |
|---|---|---|
| El entorno local rechazaba adjuntos desde 3 MB, aunque el formulario dice 5 MB | Guardaba cada archivo en `localStorage` en base64; el límite de ~5 MB es por sitio y lo comparte con las reservas | `fusion/adjuntos-local.js`: IndexedDB, binario, hasta 5 MB |
| Pulsar un adjunto daba 404 | `/_blob/<id>` se traducía solo en `<img>`, no en `<a>` | Se traduce en enlaces e imágenes; los adjuntos antiguos se siguen leyendo |
| La pantalla del equipo exigía abrir Reserva antes | El inventario lo crea Reserva | Lo carga en un marco oculto del mismo origen y espera |
| Se podía reservar en línea un equipo en uso | Las sesiones no ocupaban franjas en Reserva | Ocupación virtual en `stBase` y `opOcup`; nunca se escribe |
| Quien usaba su equipo reservado quedaba como inasistente | La sesión no registraba llegada | Llegada y salida desde la sesión; se conserva el historial |
| Una reserva pendiente daba el turno | El filtro aceptaba `pendiente` | Solo confirmada o en curso |
| El personal que abría `#caso-…` veía «pide que te asignen un rol» | `rol()` devuelve «usuario» en vista de usuario | Los enlaces de administración pasan a esa vista para el personal |
| El monitoreo no permitía cerrar una sesión | No existía la acción | «Finalizar sesión» con confirmación |

**Se retiró de la lista** «`esEquipo` y `xEquipos` no clasifican igual»: no era un defecto.
`esEquipo` distingue lo que se **presta** (entrega y devolución, como el portátil) de los
puestos fijos (llegada y salida). Los 40 computadores son puestos, y así deben registrarse.

## Defectos conocidos, no corregidos

- La base de demostración de Reserva ocupa unos 2,7 MB de los ~5 MB de `localStorage`. La
  sección «Almacenamiento y datos» avisa al pasar del 80 %. Desaparece con el backend.
- `calendario/index.html` (901 KB) se editó para añadir dos `<script>` sin leerlo completo;
  el cambio está acotado a esas dos líneas y lo cubren las suites BC y G.
