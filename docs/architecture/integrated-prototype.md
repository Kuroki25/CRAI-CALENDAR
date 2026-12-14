# Prototipo integrado local (Reserva + Calendario CRAI)

> Responsabilidad: cómo está construido el **prototipo integrado** `CRAI-App-Local/`, que une Reserva de espacios y el
> Calendario CRAI (specs 026, 027 y 028). Su código **no está en este repositorio**: vive en la carpeta local del
> proyecto y no se migra mientras el equipo no lo indique (ver [../handoff/progress.md](../handoff/progress.md)). La
> arquitectura del prototipo publicado (solo Reserva) está en [current-architecture.md](current-architecture.md);
> la de producción sigue pendiente (ADR-006).
>
> Fuente: inventario del código del 2026-12-12 (`CODE-LOCAL` en [../handoff/source-map.md](../handoff/source-map.md)).
> Las citas `archivo:línea` son de `CRAI-App-Local/`.

## Vista general

```mermaid
flowchart TB
  P[index.html<br/>portada] --> R[reserva/index.html<br/>26 módulos JS]
  P --> C[calendario/index.html<br/>archivo único, ~4.700 líneas]
  P --> E[equipo/<br/>pantalla del computador · SIMULADOR]
  subgraph fusion["fusion/ (capa de integración, ADR-014)"]
    D[datos-crai.js<br/>fuente única]
    PU[puente.js<br/>solo lectura]
    CU[cuentas.js]
    US[sesiones-uso.js<br/>servicio simulado]
  end
  R --- fusion
  C --- fusion
  E --- CU & US
  R -->|localStorage crai-prototipo-unificado-db| LS1[(Datos de Reserva)]
  C -->|localStorage crai-datos| LS2[(Datos del Calendario)]
  PU -.lee.-> LS2
  R -->|IndexedDB crai-adjuntos| IDB[(Adjuntos 5 MB)]
```

- **Tres pantallas y una portada**, todas estáticas. Se sirven con `python -m http.server 8777 --bind 127.0.0.1` (`abrir.cmd`); por `file://` no funcionan las fuentes ni IndexedDB.
- **Sin servidor ni base compartida**: cada navegador tiene sus propios datos. Lo que en producción haría un servidor (sesiones de uso, cuentas) es un servicio simulado en el navegador «con forma de servidor» (ADR-016, ADR-017).
- **Las dos aplicaciones no se editan.** Todo lo nuevo está en `fusion/` y se conecta envolviendo funciones globales; a los `index.html` solo se les agregan etiquetas `<script>` y `<link>` (ADR-005, ADR-014).

## Las dos aplicaciones

| | Reserva de espacios | Calendario CRAI |
|---|---|---|
| Origen | `CRAI Reserva · Búsqueda unificada proyecto principal.zip` (2026-12-09), **más reciente** que `app/` (Q-064) | `Calendario CRAI · prototipo administracion y formularios.zip` (2026-12-09) |
| Estructura | `index.html` + `js/` (26 módulos) + `css/` + `img/` + `vendor/` | Un solo `index.html` con HTML, CSS y JS; `fotos/` |
| Estado global | `S` (base), `S.u` (flujo unificado) | `S` con 22 colecciones, `UI`, `PRIV` |
| Persistencia | `claude.use()` → `runtime-local.js` → `localStorage` `crai-prototipo-unificado-db` | `store.set/update/del` → `claude.use('db')` si existe; si no, `localStorage` `crai-datos` (`crai-demo-datos` en demostración) |
| Rutas | Fragmento `#ruta` (`route`) | Fragmento leído por `leerHash()` → `UI.view` → `V[vista]` |
| Sistema visual | Hanken Grotesk, vino `#7B1C34` | DM Sans, granate `#AC0B32`, rojo `#FF051E` ([../design/design-system.md](../design/design-system.md#calendario-crai-prototipo-integrado-local)) |
| Librerías | Locales en `vendor/` (en `app/` van por CDN, ADR-007) | `qrcodejs` 1.0.0 por CDN; DM Sans de Google Fonts |

Diferencias de `reserva/` frente a `app/` de este repositorio: 4 módulos iguales, 5 distintos (`base.js`, `datos-catalogo.js`,
`fin-reserva.js`, `modulos.js`, `unificado.js`), 17 solo en local y 2 solo en `app/` (`correcciones.js`, `pages-adaptacion.js`);
`unificado.css` difiere. Decidir cuál es la línea base es Q-064.

### Calendario CRAI: vistas

**Públicas** (sin sesión; `body.publico` oculta el menú): `publico` (`#reservar-<slug>`), `perfilPublico` (`#p-<slug>`),
`solicitar`, `reservaEspacios`, `inscripciones` (`#inscripciones[-<capId>]`), `asistencia` (`#asistencia-<capId>-<código>`),
`encuesta` (`#encuesta-<rid>-<token>`), `sondeo` (`#sondeo-<sid>-<token>`), `agendaPublica` (`#calendario-publico[-<slug>]`).

**Personal, «Mi trabajo»:** Inicio, Mi calendario, Mis reuniones, Solicitudes recibidas, Contactos (CRM), Compromisos
pendientes, Capacitaciones; Herramientas: Buscar fecha en grupo, Encuestas de satisfacción, Estadísticas; Mi atención:
Servicios que ofrezco, Mi disponibilidad, Mi cuenta (8 subsecciones); asistente de perfil de 5 pasos.

**Administración:** Asignación de solicitudes (indicadores, áreas, reglas, formulario), Campos personalizados, Equipo CRAI,
Tareas automáticas, Lista de calendarios, Integraciones, Insertar en un sitio web, Datos y apariencia. La ruta `espacios`
se conserva fuera del menú: la reserva de espacios es de Reserva.

**Integraciones declaradas y no conectadas** (la interfaz lo dice): Google Calendar, Outlook/365, Apple ICS, Zoom, Meet,
Teams, Webex, Gmail, correo transaccional, WhatsApp Business/SMS. Funcionan sin autorización: enlaces «agregar a Google u
Outlook» por URL plantilla y `wa.me` con el texto escrito. El correo es simulado (ADR-008).

## Capa `fusion/`

### Orden de carga

| Pantalla | Orden |
|---|---|
| Reserva (`reserva/index.html:29-66`) | `CRAI_LOCAL` → `datos-catalogo` → `runtime-local` → **adjuntos-local** → `base` → `modulos` → **cuentas** → **sesion-reserva** → `unificado` … `cuadricula` → **fusion.css** → **datos-crai** → **puente** → **fusion-reserva** → **actividades-reserva** → **sesiones-uso** → **equipos-reserva** → **acceso-reserva** |
| Calendario (`calendario/index.html`) | **ruta-temprana-calendario** (línea 520, **antes** del JS propio, ADR-015) … JS propio … **fusion.css** → **datos-crai** → **puente** → **fusion-calendario** → **cuentas** → **acceso-calendario** |
| Equipo (`equipo/index.html`) | CSS de Reserva + `fusion.css` + `equipo.css`; **cuentas** → **sesiones-uso** → `equipo.js` |

### Archivos

| Archivo | Carga en | Envuelve | Expone | Almacenamiento | Spec |
|---|---|---|---|---|---|
| `adjuntos-local.js` | R | `CRAI_RT.use("assets")` | `CRAI_ADJUNTOS` | IndexedDB `crai-adjuntos` (almacén `archivos`) | 027 |
| `cuentas.js` | R, C, E | — | `CRAI_CUENTAS` | `crai-cuentas-demo`, `crai-sesion-demo`, `crai-intentos-demo`, `crai-invitaciones-demo`; sessionStorage `crai-volver`, `crai-sesion-vencio` | 027 |
| `sesion-reserva.js` | R | Propiedades `S.uid`, `S.owner`, `S.edit` | `CRAI_SESION` | `craiDemoVista` | 027 |
| `datos-crai.js` | R, C | — | `CRAI_DATOS`, `CRAI_EQUIPO` | — (datos) | 026–028 |
| `puente.js` | R, C | — | `CRAI_PUENTE` (`leer`, `actividades`) | Lee `crai-datos` / `crai-demo-datos`; **nunca escribe** | 026, 028 |
| `fusion-reserva.js` | R | `route`, `renderNav`, `renderShell`, `renderSideNav` | `CRAI_FUSION_RESERVA` | `crai-prefs.tema` | 026, 027 |
| `actividades-reserva.js` | R | — | `CRAI_ACTIVIDADES` | Escucha `storage` de `crai-(demo-)datos` | 028 |
| `sesiones-uso.js` | R, E | — | `CRAI_USO` | `crai-uso-sesiones`, `crai-uso-agentes`, `crai-uso-desfase` | 027 |
| `equipos-reserva.js` | R | `xAdjuntar`, `xCrearCaso`, `route`, `renderShell`, `renderSideNav`, `stBase`, `opOcup`, `procesarInasistencias` | `CRAI_EQUIPOS` | Lee `crai-uso-sesiones`; escribe reservas por `S.db` | 027 |
| `acceso-reserva.js` | R | `route`, `renderShell`, `demoVer`, `demoBar`, `renderNav`, `crearReserva`, `renderMis` | `CRAI_ACCESO` | `craiDemoVista` | 027 |
| `ruta-temprana-calendario.js` | C | — | `CRAI_RUTA_TEMPRANA` | — | 028 |
| `fusion-calendario.js` | C | `modalMiembro`, `F["eq-miembro"]`, `crearReserva`, `leerHash`, `eventosPublicos` | — | `crai-fusion-correos` (tope 300); siembra `areas`, `equipo`, `perfiles`, `tipos` | 026–028 |
| `acceso-calendario.js` | C | `crearReserva`, `inscribir`, `A["eq-invitar"]`, `ES_ADMIN` | `CRAI_ACCESO_CAL` | Escribe `perfiles` por `store` | 027, 028 |
| `fusion.css` | R, C, E | — | Clases `fus-*`, `fus-act-*`, `fus-tema*` | — | 026–028 |

Las envolturas de `route` quitan y vuelven a poner el oyente de `hashchange`; si no, seguiría corriendo la función original.

### Fuente única de datos y siembra

- `datos-crai.js` contiene personas (14), áreas (2), servicios y `areasRetiradas`, con `versionSemilla` (6 al 2026-12-11).
- `fusion-calendario.js` siembra el Calendario con `poner()`: **no pisa** lo que el CRAI editó (`editadoPorCRAI`) y marca `S.config.semillaCRAI.version`. Las áreas retiradas pasan a `activo:false` (borrado lógico, BR-088).
- `puente.js` da a Reserva la vista del Calendario sin escribir: lee `S` en memoria, el disco o `datos-crai.js`, y superpone `datos-crai.js` cuando el Calendario aún no se abrió con la versión nueva (`alDia`).
- **Identificadores estables**: `eq-alex`, `eq-irlendi`, perfil `irlendi`, `#reservar-de-cero-a-codigo`… están en enlaces y reservas guardadas y no cambian entre versiones.

## Cuentas y roles (demostración)

| Rol | Puede | Cuenta de demostración |
|---|---|---|
| `usuario` | Reservar, sus reservas y solicitudes, agendar asesorías, inscribirse | `valentina.gomez@demo.uao.edu.co`, `santiago.rodriguez@demo.uao.edu.co` |
| `funcionario` | Lo anterior + panel del Calendario, `#admin` y `#monitoreo-equipos` de Reserva | `carlos.rios@demo.uao.edu.co` |
| `admin` («Administrador») | Todo + `S.owner` en Reserva y `ES_ADMIN` en el Calendario | `laura.mendez@demo.uao.edu.co` |

Reglas en [../product/business-rules.md](../product/business-rules.md#prototipo-integrado-cuentas-sesiones-de-uso-y-calendario-crai)
(BR-073…BR-076). Riesgos: SEC-11, SEC-12. La clave común de demostración se muestra en la portada y en la pantalla de ingreso
a propósito (cuentas ficticias); no va en este repositorio.

## Sesiones de uso de computadores

- `sesiones-uso.js` implementa el servicio con la forma del contrato de `CONTRATO-AGENTE.md` (ADR-016): `iniciar`, `estado`, `renovar`, `finalizar`, `latido`, `reporte`, `finalizarPorPersonal`, `monitoreo`, con respuestas `{ok, error, codigo}`.
- Estados de sesión `activa | finalizada | vencida`; de uso en el monitoreo `fuera-servicio | en-uso | sin-conexion | reservado | libre`; de conexión `nunca | en-linea | sin-conexion`.
- La sesión y la reserva son **una sola ocupación**: `stBase` muestra el equipo ocupado y `opOcup` rechaza reservar encima; iniciar sobre la reserva propia registra la llegada (`checkin.por:"sesion-uso"`).
- Exclusión con `navigator.locks` (sin él, solo avisa).
- `equipo/`: pantalla del computador rotulada **SIMULADOR**, con controles para elegir equipo, simular sin red y adelantar el reloj. Latido cada 5 s.
- `#monitoreo-equipos` (Reserva, personal): 8 columnas, repinta cada 5 s, «Finalizar sesión».

Parámetros y reglas: BR-077…BR-083 y Q-066.

## Reporte de fallo desde el equipo

`#reportar-equipo=<id>[&s=<sesión>]` reutiliza el formulario de casos (`xCasoForm`) y le añade validaciones: firma del
archivo contra su tipo, contradicción equipo/código de barras, envío duplicado en 120 s y anonimato real (BR-082). Los
adjuntos (PDF, JPG, PNG, 5 MB) van a IndexedDB (ADR-018). El escáner usa `BarcodeDetector` y pide la cámara solo al pulsar.

## Asesorías y Calendario de actividades (Reserva)

- `#asesorias` (`fusion-reserva.js`): 14 personas con foto o iniciales, filtros combinables (buscador sin tildes, tipo de servicio, área, funcionario), servicios con «Elegir fecha» → `../calendario/index.html#reservar-<slug>` y «Ver su agenda completa» → `#p-<slug>`.
- Debajo, el **Calendario de actividades** (`actividades-reserva.js`, spec 028): capacitaciones publicadas y eventos públicos del Calendario, semana/día, agenda y detalle; «Inscribirme» → `#inscripciones-<capId>`.

## Tema claro y oscuro

Una sola preferencia `crai-prefs.tema` (`light`, `dark` o del sistema) para todas las pantallas (026/FR-012).

| Pantalla | Control | Sigue cambios de otra pestaña |
|---|---|---|
| Portada | Botón propio | Sí (`storage`) |
| Reserva | Botón flotante de `fusion-reserva.js` (su base no tiene tema) | Sí |
| Calendario | El suyo (incluye «Según el sistema») + `fus-tema-pub` en páginas públicas | Sí |
| Equipo | Ninguno: aplica la preferencia al cargar | No (TD-021) |

## Claves de almacenamiento

| Clave | Tipo | Dueño |
|---|---|---|
| `crai-prototipo-unificado-db` (+ `-db`, `-archivos`) | localStorage | Reserva |
| `crai-datos`, `crai-demo-datos` | localStorage | Calendario |
| `crai-prefs` | localStorage | Calendario; tema compartido |
| `crai-priv`, `crai-demo-priv`, `crai-sol-borrador`, `crai-demo*` | localStorage | Calendario |
| `crai-cuentas-demo`, `crai-sesion-demo`, `crai-intentos-demo`, `crai-invitaciones-demo` | localStorage | `cuentas.js` |
| `crai-uso-sesiones`, `crai-uso-agentes`, `crai-uso-desfase` | localStorage | `sesiones-uso.js` |
| `crai-fusion-correos` | localStorage | `fusion-calendario.js` |
| `craiDemoVista` | localStorage | Reserva (vista de demostración) |
| `crai-volver`, `crai-sesion-vencio` | sessionStorage | `cuentas.js` |
| `crai-adjuntos` | IndexedDB | `adjuntos-local.js` |

La base de Reserva ocupa unos 2,7 MB de los ~5 MB de `localStorage`.

## Pruebas

10 suites de Playwright (198 comprobaciones al 2026-12-11) y un guion manual (`CRAI-App-Local/PRUEBAS-MANUALES.md`, 8
bloques). Los scripts están en la evidencia de cada spec. Detalle en
[../engineering/testing-strategy.md](../engineering/testing-strategy.md#prototipo-integrado-local).

## Límites conocidos

Este prototipo no es la base de producción, pero sí la referencia del modelo de funcionamiento (PDR-036). Su portada es el punto de acceso común entre Reserva y el Calendario (PDR-034). La arquitectura propuesta para Calendarios CRAI está en ADR-019 y la spec [030](../../specs/030-calendarios-crai-plataforma/spec.md).


- Todo vive en un navegador: dos computadores no comparten datos (lo resuelve el backend de `CONTRATO-AGENTE.md`, ADR-006).
- Reglas, roles y visibilidad se deciden en el cliente: SEC-11 a SEC-15.
- 8 computadores tienen código de barras provisional (Q-005).
- Deuda: TD-018 a TD-022 en [../handoff/prototype-inventory.md](../handoff/prototype-inventory.md#deuda-técnica).
