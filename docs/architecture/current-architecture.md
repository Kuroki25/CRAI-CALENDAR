# Arquitectura actual del prototipo

> Responsabilidad: cómo está construido **hoy** el prototipo **publicado** (Reserva). El prototipo integrado local, que suma el Calendario CRAI, cuentas y sesiones de uso de computadores, está en [integrated-prototype.md](integrated-prototype.md).
>
> Cómo está construido **hoy** el prototipo. **No es la arquitectura de producción**: esa decisión está pendiente (ADR-006 en [technical-decisions.md](technical-decisions.md)). El modelo de dominio está en [domain-model.md](domain-model.md) y la persistencia, en [data-model.md](data-model.md).

## Vista general

```mermaid
flowchart TB
  subgraph Navegador
    H[index.html<br/>estructura mínima] --> CSS[estilos.css + unificado.css]
    H --> JS[Scripts clásicos que comparten variables globales]
    JS --> RT{{"Runtime: claude.use('db'|'user'|'assets'|'downloads')"}}
  end
  RT -->|Versión publicada| ART[(Base compartida del entorno<br/>de artefactos de Claude)]
  RT -->|Paquete y prototipo| LS[(localStorage vía runtime-local.js)]
  RT -.->|Objetivo, no implementado| PG[(PostgreSQL UAO + SSO + SMTP)]
  CDN[CDN cdnjs: qrcodejs 1.0.0, xlsx 0.18.5,<br/>jsPDF 2.5.1, jsPDF-AutoTable 3.8.2] --> JS
  GF[Google Fonts: Hanken Grotesk] --> CSS
```

- **Tipo:** aplicación de una sola página en HTML, CSS y JavaScript **sin framework, sin compilación y sin módulos ES**. Scripts clásicos que comparten variables globales (`S`, `TABS`, funciones).
- **Navegación:** por fragmento de URL (`#inicio`, `#buscar`…). Ver [../design/user-flows.md](../design/user-flows.md#rutas).
- **Render:** funciones que escriben `innerHTML` con plantillas de texto y escapan los datos con `esc()`. Un estado global `S` alimentado por suscripciones en tiempo real (`onSnapshot`) y un `schedule()` con `requestAnimationFrame` que llama a `refresh()`.

## Archivos y responsabilidades

Rutas en `references/original-prototype/prototipo-unificado/js/`. El paquete `plataforma/` y `demo/` tiene la misma estructura.

| Orden de carga | Archivo | Líneas | Responsabilidad |
|---|---|---|---|
| 0 | `index.html` | — | Define `window.CRAI_LOCAL` (modo y clave de almacenamiento) |
| 1 | `datos-catalogo.js` | 3 | Catálogo inicial sin datos personales para el runtime local |
| 2 | `runtime-local.js` | 150 | Implementa `claude.use()` sobre `localStorage` (base, usuario, recursos, descargas) y la barra de rol local |
| 3 | `base.js` | 833 | Utilidades, estado `S`, `init()`, rutas, disponibilidad (`stBase`, `rangeFree`), filtros, grilla, ficha, formulario de reserva, *lease*, `claim` y `release`, Mis reservas, administración de reservas, dashboard |
| 4 | `modulos.js` | 1029 | Experiencia del usuario (encuestas, casos, indicadores, planes, informes, correo), computadores y mantenimiento, salas en grupo, programas y facultades, demo |
| 5 | `unificado.js` | 623 | Flujo unificado: estado `S.u`, inicio, buscador, resultados, horario, selección, recomendaciones, paso al formulario existente. Llama a `init()` al final |
| 6 | `fin-reserva.js` | 490 | Aviso de 10 min, encuesta de experiencia por reserva, panel `xevalres` |
| 7 | `perfil-encuesta.js` | 361 | Catálogos de perfil, combobox, perfil dinámico (encuesta, Mis datos, formulario de reserva), filtros de informes, PDF, pestaña `xperfiles` |
| 8 | `enc-general-def.js` | 1 | Definición de la encuesta general (18 preguntas y 10 secciones) para la migración local |
| 9 | `encuesta-general.js` | 305 | Asistente por secciones, reanudación, resultados y exportación de la encuesta general |

En las versiones publicadas (`references/original-prototype/version-publicada/*.html`) todo va incrustado en un solo HTML. Las imágenes están en `img/`. La plataforma estable no carga `runtime-local.js` ni datos de catálogo: lee la base del entorno.

## Patrón de extensión

Los módulos extienden la base **sin modificarla**, envolviendo funciones globales declaradas:

```js
{const o0=openDrawer; openDrawer=function(){ const x=o0.apply(this,arguments); /* extensión */ return x }}
```

Funciones envueltas hoy, por varios módulos en cadena:
`openDrawer`, `crearReserva`, `putItem`, `confirmacion`, `renderMis`, `renderShell`, `renderNav`, `renderGrid`, `ficha`, `syncTimes`, `validar`, `renderPerfilForm`, `xEncIntro`, `xListaEncuestas`, `xEncAbierta`, `xBody`, `xFiltrosHTML`, `xBindFiltros`, `xRange`, `xPDF`, `qOpts`, `demoBar`, `paintLogo`.

- **Ventaja:** cambios aislados y reversibles.
- **Riesgo:** el orden de carga define el comportamiento y la cadena es difícil de rastrear (TD-003).

## Runtime y servicios

| Servicio | Publicado | Local |
|---|---|---|
| `db` | Colecciones y documentos con `onSnapshot`, `get`, `set`, `update`, `delete`, consultas `where`, `orderBy`, `limit` y *leases* (`acquire`) | Emulado en `localStorage` |
| `user` | `id()`, `isOwner()`, `canEdit()`, `can('data.write')`, `profiles()`, `search()` | Barra para elegir Administración o Usuario |
| `assets` | Logo y fotos subidas (`/_blob/<id>`) | Archivos locales |
| `downloads` | `save({filename, data})` | Descarga del navegador |

## Roles y pestañas

Pestañas de administración (`TABS`), con roles tomados del código:

| Grupo | Pestaña (`id`) | Roles |
|---|---|---|
| Reservas | Resumen general (`resumen`) | superadmin, admin |
| | Calendario de reservas (`calendario`) | superadmin, admin, atencion |
| | Solicitudes pendientes (`solicitudes`) | superadmin, admin |
| | Reservas y asistencia (`reservas`) | superadmin, admin, atencion |
| | Espacios, puestos y equipos (`recursos`) | superadmin, admin |
| | Bloqueos y mantenimiento (`bloqueos`) | superadmin, admin |
| | Catálogo y formularios (`catalogo`) | superadmin, admin |
| | Políticas de reserva, Usuarios y roles, Configuración, Auditoría | superadmin |
| Experiencia | Dashboard de experiencia, Indicadores y fórmulas, Respuestas abiertas, Informes, Resultados de experiencia - Reservas CRAI, Resultados de la encuesta general | superadmin, admin, analista |
| | Encuestas, Servicios evaluables, Usuarios y caracterización, Correo y escalamiento | superadmin, admin |
| | Quejas y solicitudes (`xcasos`) | superadmin, admin, responsable |
| | Planes de acción (`xplanes`) | superadmin, admin, analista, responsable |

Asignación de rol:
- `superadmin` = dueño del artefacto.
- Los editores tienen el rol registrado en `roles/{uid}`; sin registro, actúan como `atencion`.
- Quien no edita es `usuario`.

En la versión publicada **el rol se decide en el cliente** a partir de los permisos del entorno (`rol()` en `base.js`). Ver [../engineering/security.md](../engineering/security.md).

## Disponibilidad y concurrencia

Reglas BR-001…BR-008 en [../product/business-rules.md](../product/business-rules.md#disponibilidad).

Mecanismo:
- Un documento por recurso y fecha (`ocupacion/{recurso}__{fecha}`).
- *Lease* del runtime de 1,2 s, con hasta 10 reintentos y espera aleatoria.
- Lectura, verificación de franjas y escritura parcial (`update` de las franjas).
- Si falla la escritura de la reserva después del `claim`, se ejecuta `release`.

No hay transacción atómica entre `ocupacion` y `reservas` (TD-005).

## Manejo de errores

- Errores de base: `onDbErr` muestra un banner si se revoca el acceso; a los 10 s sin configuración, banner de reintento.
- Conflicto de reserva: excepción `Conflicto` con un mensaje para el usuario.
- Validación: lista de errores agrupada en el formulario (`showErr`).
- Encuestas y perfiles: errores junto al campo y resumen con `role=alert`.

## Limitaciones técnicas conocidas

Detalle y prioridad en [../handoff/prototype-inventory.md](../handoff/prototype-inventory.md#deuda-técnica).

1. Validación de negocio solo en el cliente.
2. Sin pruebas automatizadas versionadas ni herramienta de compilación.
3. Estado global compartido y extensiones por envoltura.
4. Catálogos duplicados en código y base de datos.
5. Avisos y encuesta automática solo con la página abierta.
6. Dependencia de CDN y Google Fonts (sin funcionamiento completo sin conexión, aunque el paquete se abre sin servidor).
7. Cada cliente se suscribe a toda la ocupación de la fecha consultada (un documento por recurso, hoy 63) y a colecciones completas (`reservas` y `perfiles` para el personal). No hay paginación ni consultas del lado servidor (riesgo de escala R-04).
