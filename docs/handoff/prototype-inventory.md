# Inventario del prototipo

> Responsabilidad: qué contiene el prototipo, cómo clasificarlo para la transición, deuda técnica (`TD-xx`) y riesgos (`R-xx`). La arquitectura está descrita en [../architecture/current-architecture.md](../architecture/current-architecture.md); la estrategia de transición, en [../engineering/migration-strategy.md](../engineering/migration-strategy.md).

## Ubicación de las copias

Todas están en `references/original-prototype/` y son de solo lectura.

| Copia | Qué es | Cuándo usarla |
|---|---|---|
| `version-publicada/plataforma-estable.html` (+ `img/`) | Snapshot de la plataforma publicada el 2026-12-04 (versión 22), un solo HTML | Referencia de lo que ven los usuarios hoy |
| `version-publicada/demo.html` | Snapshot de la demo publicada (versión 20) | Presentaciones; incluye el generador de datos ficticios |
| `prototipo-unificado/` | Fuente modular: `index.html`, `css/`, `js/`, `img/` | **Lectura del código por archivo** (la más legible) |
| `paquete-CRAI-Reserva-UAO/` | Paquete entregable: `plataforma/`, `demo/`, `datos/`, `despliegue/`, `propuesta-bienvenida/`, `recursos/`, `documentacion.html`, `LEEME.md` | Ejecutar sin servidor (`file://`), esquemas SQL, catálogo JSON |
| `lienzo-bienvenida/` | Plantillas del lienzo de diseño (`Main`, `Movil`, `Buscar` `.dc.html`) | Propuesta de bienvenida (PDR-024) |

**Fuera de `references/`:**

| Copia | Qué es | Cuándo usarla |
|---|---|---|
| `app/` (este repositorio) | Reserva desplegable en GitHub Pages (spec 024) con las correcciones de 025 | Sitio publicado |
| `CRAI-App-Local/` (carpeta local del proyecto, **no versionada aquí**) | Prototipo integrado: Reserva más reciente (26 módulos), Calendario CRAI, capa `fusion/`, pantalla del equipo (specs 026–028) | Referencia funcional más completa al 2026-12-12. Ver [../architecture/integrated-prototype.md](../architecture/integrated-prototype.md). No se migra al repositorio sin instrucción del equipo (Q-064) |

## Clasificación para la transición

| Clase | Elementos |
|---|---|
| **Reutilizable directamente** | Catálogo (`datos/catalogo.json`); catálogos de perfil (`datos/catalogos-encuesta.json`); textos de recomendaciones (`RECS`); definiciones de encuestas (`enc-fin-reserva`, `enc-general`); causas de mantenimiento; ilustraciones, fotografías y logo; textos de interfaz y mensajes de error; códigos de barras (`datos/computadores-codigos.csv`) |
| **Referencia visual** | Todo el CSS (tokens en [../design/design-system.md](../design/design-system.md)); capturas en `references/screenshots/estado-actual/`; lienzo de bienvenida |
| **Referencia funcional** (comportamiento que debe conservarse; ver criterios de equivalencia en la estrategia de migración) | `validar()`, `estadoRango()`, `conjunto()`, `evaluar()`, `alternativas()`, `clicGrilla()`, el ciclo de la reserva, el flujo de encuestas por pasos, el perfil dinámico, los indicadores `xInd` y el radicado |
| **Candidata a refactorización** | Extensiones por envoltura (TD-003), plantillas `innerHTML` sin componentes (TD-002), tres conjuntos de íconos (TD-008), CSS sin escala de espaciado (TD-007), `horario()` que sustituye `filtrados` temporalmente (TD-004) |
| **Simulación o solo prototipo** | `runtime-local.js` (`localStorage`); datos y generador de la demo (`DEMO_UID`, `demoGenerar`); botón «Reiniciar datos»; migraciones locales (`migrarServicios`, `CRAI_EG_DEF`), que solo corren con `window.CRAI_LOCAL` |
| **Dependencia pendiente** | SMTP o Graph, SSO UAO, PostgreSQL, alojamiento (Q-007); planos (Q-002); códigos de barras (Q-005) |
| **Requiere nueva implementación para producción** | Validación de reservas y límites en el servidor; transacción entre reserva y ocupación; autorización por rol en el servidor; consecutivo de radicado en el servidor; envío de correos (worker); avisos con el navegador cerrado; liberación automática de inasistencias si se aprueba (Q-010); auditoría inmutable |

## Funciones principales por archivo

| Archivo | Funciones clave |
|---|---|
| `base.js` | `init`, `subOcup`, `route`, `renderShell`, `stBase`, `stCell`, `rangeFree`, `filtrados`, `renderGrid`, `ficha`, `openDrawer`, `syncTimes`, `validar`, `withLease`, `opOcup`, `claim`, `release`, `putItem`, `patchItem`, `crearReserva`, `confirmacion`, `renderMis`, `cancelar`, `aprobar`, `rechazar`, `checkIn`, `checkOut`, `procesarInasistencias`, `bBloqueos`, `formCRUD`, `bPoliticas`, `bUsuarios`, `bConfig`, `bAuditoria`, `bResumen`, `exportar` |
| `modulos.js` | `xInit`, `xRoute`, `xShell`, `xEncPreguntas`, `xRadicado`, `xCrearCaso`, `xCasoUpd`, `xVence`, `xRange`, `xInd`, `xKpis`, `xbEncuestas`, `xEditor`, `xbCasos`, `xClasificar`, `xbPlanes`, `xReporte`, `xPDF`, `xSave`, computadores (Code 128, etiquetas, lectura), salas en grupo, `enhProg`, demo |
| `unificado.js` | `defaults`, `estadoRango`, `motivoTipo`, `conjunto`, `evaluar`, `validarQ`, `setFecha`, `montarAcceso`, `elegirTipo`, `formHTML`, `aplicar`, `seleccionar`, `shellInicio`, `shellBuscar`, `uRefresh`, `alternativas`, `horario`, `clicGrilla`, `selBar`, `abrirRec`, `marcarRecForm`, `formReserva`, `migrarServicios` (solo local) |
| `fin-reserva.js` | `sincronizar` (hora del servidor), `pendientes`, `tick`, `abrirAviso`, `finalizarUso`, `abrirEvaluacion`, `guardar`, `seccionExperiencia`, `panel`, `exportar` |
| `perfil-encuesta.js` | `combo`, `campoHTML`, `introPerfil`, `misDatos`, `campoReserva`, `selProgramas`, `selFacultades`, `selCategorias`, `selServicios`, envoltorios de `xRange` y `xPDF` |
| `encuesta-general.js` | `asistente`, `leer`, `validar`, `vistas`, `exportar` |

## Deuda técnica

| ID | Deuda | Impacto | Prioridad sugerida |
|---|---|---|---|
| TD-001 | Catálogos duplicados: programas (98 en el código y 75 en la base), facultades (6 en el código y 4 en `FACS`), servicios con migraciones escritas en el código (`SERV_UPS`) | Inconsistencias en filtros e informes; no administrables | Alta |
| TD-002 | Plantillas `innerHTML` sin componentes reutilizables | Duplicación, riesgo de XSS si se olvida `esc()` | Media |
| TD-003 | Extensión por envoltura en cadena de 20+ funciones globales; el orden de carga importa | Difícil de rastrear y probar | Alta antes de crecer |
| TD-004 | `horario()` reemplaza `filtrados` y `S.f` temporalmente para reutilizar `renderGrid` | Frágil ante cambios de la base | Media |
| TD-005 | Reserva y ocupación en dos escrituras no atómicas | Ocupación huérfana si falla la segunda (mitigado con `release`) | Alta para producción |
| TD-006 | Validación de negocio solo en el cliente | Ver R-01 | Alta para producción |
| TD-007 | CSS sin escala de espaciado ni tokens de breakpoint (16 cortes) | Inconsistencia visual | Baja |
| TD-008 | Tres conjuntos de íconos SVG (`ICON`, `UI`, `P`) | Duplicación | Baja |
| TD-009 | `recomendaciones.js` se retiró del paquete al adoptar el flujo unificado (se conserva en `references/original-prototype/modulos-retirados/`), pero `LEEME.md` todavía lo describe. La fuente única del texto es `RECS` en `unificado.js` | Confusión documental | Baja: corregir `LEEME.md` en la próxima entrega del paquete |
| TD-010 | `LEEME.md` del paquete con una tabla mal formada en «Módulos agregados»; `documentacion.html` desactualizada al 2026-12-03 (sin flujo unificado ni módulos del 2026-12-04) | Documentación engañosa | Media: este paquete de contexto la reemplaza como fuente de verdad |
| TD-011 | Sin pruebas automatizadas versionadas; los scripts de verificación usan rutas absolutas de la sesión | No hay regresión repetible | Alta |
| TD-012 | Clasificación de comentarios por palabras clave descrita como «IA» en documentos anteriores | Expectativa errónea | Baja (corregido en este paquete) |
| TD-013 | **Las funciones de reglas no son alcanzables para pruebas unitarias.** `unificado.js` y `perfil-encuesta.js` son IIFE: el primero no publica nada y el segundo solo `{CAT, campoDe, usaPerfil}`, así que `estadoRango`, `motivoTipo`, `conjunto`, `alternativas` y `facCanon` no se alcanzan ni desde Node ni desde `page.evaluate`. En cambio `base.js` y `modulos.js` no están envueltos, así que `stBase`, `stCell`, `rangeFree`, `validar` y `xInd` sí son globales | Los casos redactados como «Unitaria» en `001/TC-011`, `001/TC-012` y `012/TC-008` **no son ejecutables hoy**; bloquea el nivel unitario de la spec 022 | Alta antes de la suite (spec 022) |
| TD-014 | **Defectos confirmados por lectura de código el 2026-12-07.** (a) `xComentarios()` declara `const d=S.x.d` y nunca lo lee, así que el «Análisis de comentarios» y «Respuestas abiertas» ignoran los filtros (Q-017); (b) el grupo «Otros registros (histórico)» de facultad es **inalcanzable**, porque `facCanon` devuelve el valor crudo cuando nada coincide y `if(c)continue;` descarta todos los candidatos, lo que contradice PDR-019; (c) `previoMD` **adivina** la facultad desde el nombre del programa y la guarda si la persona envía «Mis datos» (BR-069); (d) `xVence` devuelve siempre `null` porque los tres niveles tienen `horas: null`, así que «Vencidos» vale siempre 0 (Q-011); (e) la rama «Sin terminar» de la exportación de la encuesta general es inalcanzable, porque el panel filtra `r.completa` | Informes que se contradicen o afirman lo que no pueden saber; datos adivinados guardados como propios | Alta: (a), (c) y (d) afectan decisiones |
| TD-015 | `bResumen` (`base.js`) llama a `salasGrupales` (`modulos.js`) **sin guarda**, de modo que la base depende de un módulo que se carga después: invierte la dirección de ADR-005 y expone la base al orden de carga | Si `modulos.js` no carga, el resumen falla | Media (agrava R-05) |
| TD-016 | Inconsistencias menores verificadas: ternario muerto `CONF.modo === 'demo' ? 'admin' : 'admin'` en `runtime-local.js:83`; id `pfE` duplicado en el DOM (el `<div>` de errores de «Mis datos» y el `<select>` del panel); `marca(n,q)` recibe las palabras buscadas y no resalta nada; los adjuntos `/_blob/...` de planes de acción no abren por `file://` porque `runtime-local.js` solo traduce `<img src>`; `xEditor` filtra con `s!==''` donde `s` no está declarada en ese ámbito, lo que en modo estricto lanzaría `ReferenceError` (**sospecha sin ejecutar**, pendiente de confirmar) | Código engañoso; dos fallos reales de interfaz | Baja, salvo el posible `ReferenceError` |
| TD-017 | `datos-catalogo.js:3` declara el logotipo institucional como `"../recursos/imagenes/logo-uao-crai-color.png"`. Ese `..` **sale de la carpeta publicada**: bajo `https://usuario.github.io/<repo>/` la petición se va a la raíz del dominio y responde **404**, así que el panel «Configuración» mostraba el logotipo roto. Detectado el 2026-12-07 auditando el sitio ya publicado, no el código. `app/img/logo.png` es byte a byte ese mismo archivo (73 676 bytes), así que `025/FR-007` lo repunta en tiempo de ejecución sin tocar el original ni sustituir ninguna imagen. El guardarraíl de publicación solo miraba rutas absolutas y por eso lo dejó pasar: ahora también detecta las que llevan `..` y exige que alguien las neutralice | Baja | Mitigada |

| TD-018 | **Calendario CRAI en un solo archivo de ~4.700 líneas** (HTML, CSS y JS). La capa `fusion/` envuelve `leerHash`, `eventosPublicos`, `inscribir`, `crearReserva`, `modalMiembro`… por nombre | Una versión nueva del Calendario puede romper la fusión sin aviso; solo las suites lo detectan | Alta antes de recibir otra versión |
| TD-019 | **Tokens duplicados y divergentes**: Reserva, Calendario y portada tienen su propia paleta; la portada en oscuro usa `--rojo #FF4D6D`, `--line #372c30`, `--ink #f2eceb`, distintos de Reserva | Inconsistencia visual entre pantallas (Q-069) | Media |
| TD-020 | `CRAI-App-Local/reserva/index.html`: el título termina en «(Copy)» y la línea 1 trae un `<!doctype html><html>…<body>` extra antes del segundo `<!doctype>` | El navegador lo tolera; título incorrecto en la pestaña | Baja |
| TD-021 | La pantalla del equipo aplica el tema solo al cargar: no tiene control ni sigue cambios de otra pestaña | Inconsistencia menor con 026/FR-011 | Baja |
| TD-022 | Las suites del prototipo integrado viven en la evidencia de cada spec (`specs/026…028/evidence/`) con la ruta de Playwright por variable `PW`, no como suite instalable | Reejecución manual; sin CI | Media (spec 022) |
| TD-023 | Calendario: `agendable:false` solo oculta el servicio de las listas; `#reservar-<slug>` abre cualquier servicio y deja agendarlo (`calendario/index.html:1025`, `:4223`). La oferta `of-cine-foro` y el servicio `cine-foro` comparten el slug | Se puede agendar como cita lo que es un evento | M · PDR-037 fija qué es cita y qué es evento |
| TD-024 | Calendario en modo local: todas las cuentas comparten `ME.id = "local"` (`:1510`); servicios sin control de propietario (`:4262-4263`); rutas administrativas sin guarda de rol (solo se ocultan botones) | El prototipo local no puede demostrar permisos por funcionario (Q-089, SEC-16) | A |
| TD-025 | **Descartada (2026-12-13).** Por lectura del código base parecía que la agenda pública incluía borradores; la capa `fusion/` ya los filtra (`fusion/fusion-calendario.js:875-883`, spec 028), y la ejecución lo confirma (030/evidence) | — | — |
| TD-026 | «Mis asesorías» de Reserva lee solo `crai-datos`, no `crai-demo-datos` (`fusion/acceso-reserva.js:254` frente a `fusion/puente.js:40-42`) | En la demostración no aparecen las asesorías | B |
| TD-027 | `CRAI-App-Local/PRUEBAS-MANUALES.md` usa áreas retiradas el 2026-12-11 | Guion manual desfasado | B |
| TD-028 | Bloqueos atómicos de horario y cupo (`slots`, `cupos`) solo con base compartida; en local, solo en memoria (`:804-811`, `:2811`) | La concurrencia no se puede demostrar en local | M |
| TD-029 | La asistencia por QR registra a personas no inscritas sin revisar el cupo (`:3189`) | Puede superar el cupo (BR-089) | M |
| TD-030 | Dos fuentes de catálogo en el Calendario: la oferta formativa del código (`:684-711`, cargada a mano) y los servicios de `datos-crai.js` | Duplicidad y nombres distintos para la misma oferta (Q-084) | M |
| TD-031 | Ninguna página de Reserva ni del Calendario enlaza a la portada (punto de acceso común) | Navegación incompleta frente a PDR-034 (Q-090) | M · PDR-041: cada aplicación enlaza de vuelta |

## Riesgos

| ID | Riesgo | Probabilidad e impacto | Mitigación |
|---|---|---|---|
| R-01 | Un usuario autenticado puede escribir en `ocupacion` o en su propio `reservas/{uid}` saltándose `validar()` (por ejemplo, confirmarse una reserva que requiere aprobación o superar límites) | Media · Alto | Validación y escritura en el servidor (producción); en el prototipo, revisión periódica del personal |
| R-02 | La plataforma publicada no es infraestructura institucional: el acceso depende de cuentas Claude y del entorno de artefactos | Alta · Alto | No presentarla como producción; ADR-006 |
| R-03 | Avisos y encuesta automática solo con la página abierta | Alta · Medio | Notificaciones del servidor (worker + correo) |
| R-04 | Escala: suscripción a colecciones completas para el personal | Baja hoy (63 recursos) · Medio | Consultas paginadas en el servidor |
| R-05 | Regresiones por el orden de carga de los envoltorios | Media · Alto | Pruebas de regresión (testing strategy) antes de cada cambio |
| R-06 | Datos personales en la base del entorno de artefactos (perfiles, reservas, respuestas identificadas) | Media · Alto | Revisión de cumplimiento de la Ley 1581 antes del uso masivo |
| R-07 | Decisiones de diseño implementadas sin aprobación institucional formal (flujo unificado) | Media · Medio | Q-001 |
| R-08 | **Dos líneas de código de Reserva** (`app/` y `CRAI-App-Local/reserva/`) que divergen: 5 módulos distintos y 17 solo en local | Alta · Alto | Decidir la línea base (Q-064) antes de seguir corrigiendo en cualquiera |
| R-09 | Datos personales reales (nombres y fotos del personal) en el prototipo integrado | Media · Alto | No publicar sin la constancia de Q-062; fotos fuera del repositorio Constancia escrita confirmada (Q-062, 2026-12-13). |
