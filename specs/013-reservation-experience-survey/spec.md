# Spec 013 · Aviso de fin de reserva y encuesta de experiencia del servicio de reserva de espacios

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** (Q-009, Q-013, Q-014) |
| Implementación | IMPLEMENTED en el prototipo (plataforma estable, demo, prototipo y paquete, 2026-12-04). Funcionalidades F-16 y F-19 de [../../docs/product/project-status.md](../../docs/product/project-status.md) |
| Verificación | VERIFIED (prototipo) para los AC marcados en [acceptance-criteria.md](acceptance-criteria.md), con los scripts `t12`, `t17` y `t18` del 2026-12-04. Sin pruebas con usuarios |
| Aprobación | PDR-012, PDR-015, PDR-016 y PDR-017 (APPROVED, CONV-2026-12-04); BR-036 y BR-037 APPROVED. **Las tres ambigüedades abiertas siguen sin respuesta** |
| Fuente | `references/source-documents/07-alerta-fin-reserva-y-calificacion.txt` (S07) y `references/source-documents/10-encuesta-experiencia-reserva.txt` (S10) |
| Código | `references/original-prototype/prototipo-unificado/js/fin-reserva.js` (490 líneas; los estilos con prefijo `fr-` los inyecta el propio módulo en `<style id="frCss">`) |
| Datos | Evaluación `fr-<código>` en `respuestas/{uid}`, según [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) |

## Principio

Acompañar el final de la reserva: avisar a tiempo para entregar el espacio y recoger la experiencia **de ese uso concreto**, una sola vez por reserva y sin bloquear al usuario.

## Problema

- El usuario no sabía cuándo terminaba su reserva mientras usaba el espacio: no había aviso ni forma de declarar «ya terminé» (S07 §1).
- La primera versión implementada de la evaluación (S07 §3) era una ventana de **estrellas más 4 preguntas complementarias**, guardada en un campo `calificacion` con `general`, `limpieza` y `atencion`. No evaluaba el estado del espacio, los recursos, la facilidad de la reserva ni el tiempo asignado, y no distinguía el espacio utilizado.
- En «Tu experiencia» la encuesta aparecía como **«Encuestas abiertas»**, un nombre que el CRAI no usa (PDR-008, PDR-015, vocabulario fijo de [../../docs/design/ux-guidelines.md](../../docs/design/ux-guidelines.md#vocabulario-fijo)).
- El botón «Siguiente» del modal tenía **texto oscuro sobre vinotinto y no se leía** (U-02, captura de la usuaria del 2026-12-04).
- El personal del CRAI no podía ver resultados por espacio ni por piso (S10 §7).

## Flujo

### AS-IS (primera versión, S07 §3)

```mermaid
flowchart LR
  F[Fin del horario] --> V[Ventana única:<br/>estrellas 1 a 5 + 4 preguntas]
  V --> G[(calificacion:<br/>general, limpieza, atencion)]
  X[#experiencia] --> EA[«Encuestas abiertas»]
```

### TO-BE (implementado, S10)

```mermaid
flowchart TD
  T[tick 1 s · hora de referencia ahora] --> A{confirmada o en_curso<br/>y faltan ≤ 10 min?}
  A -->|sí, una vez| AV["#frAviso ¡Tu reserva está por finalizar!<br/>cuenta regresiva · Entendido · Finalizar mi uso"]
  AV -->|Finalizar mi uso| FU[finalizarUso: release del tiempo restante<br/>+ estado finalizada con checkout]
  T --> P{terminada, no cancelada,<br/>sin evaluación y < 24 h?}
  P -->|una vez por visita| EV
  FU --> EV["#frEval · 3 pasos · 9 preguntas"]
  M[Mis reservas: «Evaluar mi experiencia»] --> EV
  TX["Tu experiencia: ícono «Diligenciar…» · pendientes"] --> EV
  EV -->|Enviar evaluación| GD[(respuestas/uid · fr-código)]
  GD --> PA[Panel «Resultados de experiencia - Reservas CRAI»<br/>pestaña xevalres · Excel y CSV]
```

## Las 9 preguntas (`enc-fin-reserva`, `versionPreguntas: 2026-12-v2`)

Transcritas de `PREG_V2` en `fin-reserva.js`. Pasos: 1 «Identificación del espacio», 2 «Evaluación de la experiencia», 3 «Opiniones y oportunidades de mejora».

| # | Texto | Tipo | Escala u opciones | Oblig. | Indicador |
|---|---|---|---|---|---|
| 1 | ¿Qué espacio utilizaste? | única | Los 9 espacios con su piso («Sala de lectura – Piso 1»…) | Sí | — |
| 2 | ¿Cómo calificas el estado y las condiciones del espacio que utilizaste? | servicio (estrellas) | 1 Muy malo · 2 Malo · 3 Regular · 4 Bueno · 5 Excelente | Sí | — |
| 3 | ¿El espacio contaba con los recursos, mobiliario y equipos necesarios para desarrollar tu actividad? | única | Sí, completamente · Sí, parcialmente · No · No aplica | Sí | — |
| 4 | ¿Cómo calificas la facilidad para realizar la reserva y acceder al espacio? | ces (1 a 5) | 1 Muy difícil · 2 Difícil · 3 Regular · 4 Fácil · 5 Muy fácil | Sí | `ces` |
| 5 | ¿El tiempo asignado para utilizar el espacio fue suficiente para realizar tu actividad? | única | Sí, fue suficiente · Fue parcialmente suficiente · No fue suficiente | Sí | — |
| 6 | ¿Cómo calificas la atención recibida durante el proceso de entrega y uso del espacio? | única (estrellas + opción aparte) | 1 Muy mala · 2 Mala · 3 Regular · 4 Buena · 5 Excelente · **No recibí atención del personal** | Sí | — |
| 7 | En general, ¿qué tan satisfecho estás con tu experiencia en el espacio reservado? | csat (estrellas) | 1 Muy insatisfecho · 2 Insatisfecho · 3 Neutral · 4 Satisfecho · 5 Muy satisfecho | Sí | `csat` |
| 8 | ¿Qué aspecto consideras que debemos mejorar en este espacio? (+ `p8_otro` «¿Qué otro aspecto?») | múltiple + abierta condicional | 11 opciones de `MEJORAS`, incluidas «No tengo recomendaciones» y «Otro» | No | — |
| 9 | Déjanos un comentario o sugerencia sobre tu experiencia. | larga | Ayuda: «Cuéntanos qué te gustó o qué podemos mejorar» | No | — |

## Requisitos funcionales

Todos IMPLEMENTED en el prototipo, salvo FR-007.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Aviso dentro de la plataforma cuando faltan 10 minutos o menos para el fin, solo para reservas en estado `confirmada` o `en_curso`, sin recargar la página. Si el usuario entra cuando ya faltan menos de 10 min, aparece de inmediato | S07 §1–2; BR-036 | `tick`, `ESTADOS_AVISO`, `abrirAviso` |
| FR-002 | Una sola vez por reserva: se recuerda en memoria, en `localStorage` (`crai-aviso-fin-<código>`) y en el campo `avisoFin` de la reserva. No se repite al recargar ni al navegar | S07 §2 | `avisoYa`, `mostrados`, `abrirAviso` |
| FR-003 | Contenido del aviso: título «¡Tu reserva está por finalizar!», el mensaje textual de S07, cuenta regresiva circular con minutos y segundos, nombre del recurso, hora de fin y fecha, y los botones «Finalizar mi uso» y «Entendido» | S07 §1, §5 | `#frAviso`, `#frCd`, `#frRing`, `#frFin`, `#frOk` |
| FR-004 | El aviso no se abre sobre otro diálogo; al llegar la hora de fin se detiene el temporizador y el diálogo se cierra | S07 §2 | `abierto`, `pinta`, `d.onclose` |
| FR-005 | «Finalizar mi uso» libera las franjas restantes del día desde la siguiente franja de 15 min, deja la reserva en `finalizada` con `checkout` (hora, usuario y observación «El usuario finalizó su uso desde el aviso de fin de reserva.») y abre la encuesta | S07 §1, §6 | `finalizarUso`, `release`, `patchItem` |
| FR-006 | Notificación del navegador **opcional y complementaria**: se ofrece en la confirmación de la reserva y en Mis reservas; solo se emite con permiso concedido, contexto seguro y pestaña no visible. Sin permiso, el aviso interno sigue funcionando | S07 §2 | `puedeNotif`, `notificar`, `pedirPermiso`, `.fr-np`, `.fr-nbox` |
| FR-007 | **Límite declarado:** el aviso y la invitación automática solo funcionan con la plataforma abierta. Avisar con el navegador cerrado exige un servicio de notificaciones en el servidor, que **no existe** | S07 §7; R-03 | No implementado |
| FR-008 | Todas las comparaciones de tiempo usan una **hora de referencia**, no el reloj del dispositivo: `sincronizar()` lee la cabecera `Date` de una petición `HEAD` a la propia página y calcula un `offset` (corregido con la mitad del viaje y 500 ms). Se repite cada 10 min y al volver la pestaña a visible | S07 §2 | `sincronizar`, `ahora`, `offset` |
| FR-009 | Genera encuesta la reserva que ya terminó y está en `confirmada`, `en_curso` o `finalizada`. No la generan las canceladas, las pendientes de aprobación ni las que siguen activas | S10 §4; BR-037 | `ESTADOS_EVAL`, `terminada`, `pendientes` |
| FR-010 | El fin efectivo es la hora de fin de la reserva o la salida registrada, si fue anterior y la reserva está finalizada | Implementación | `finDe` |
| FR-011 | Las encuestas pendientes se conservan y se pueden responder después, durante **60 días** desde el fin, ordenadas de la más reciente a la más antigua, excluyendo las que ya tienen evaluación completa | S10 §4; BR-037 | `PEND_DIAS`, `pendientes`, `evaluacionDe` |
| FR-012 | La ventana automática aparece **una vez por visita** y solo dentro de las **24 horas** siguientes al fin; no aparece si hay otro diálogo abierto, si la reserva fue pospuesta o cerrada en la sesión, ni en los primeros 4 segundos de la carga | BR-038; S10 §4 | `tick`, `autoMostrada`, `VENTANA_POPUP_H`, `pospuesta`, `cerradasSesion` |
| FR-013 | La encuesta tiene **9 preguntas en 3 pasos**, con título «¿Cómo fue tu experiencia en el CRAI?», texto introductorio, indicador «Paso N de 3» con el nombre del paso, preguntas numeradas y botones «Anterior», «Siguiente» y «Enviar evaluación» | S10 §3, §5; PDR-015 | `PREG_V2`, `PASOS`, `pinta`, `#frEval` |
| FR-014 | El espacio se identifica desde la reserva: la pregunta 1 queda resuelta con la categoría del recurso y se muestra la tarjeta con espacio, piso, recurso, fecha, horario y la nota «Lo tomamos de tu reserva …; no necesitas seleccionarlo». La lista de los 9 espacios solo aparece si no se puede deducir | S10 §3 | `espDeCat`, `espLabel`, `.fr-esp`, `.fr-list` |
| FR-015 | Validación por paso: obligatorias la 1 en el paso 1 y las 2 a 7 en el paso 2; mensaje «Te falta responder …», marca de la pregunta y foco en la primera faltante. Las preguntas 8 y 9 son opcionales; si se marca «Otro» hay que escribir cuál | S10 §3, §5, §9 | `validar`, `#frEE`, `.fr-q.bad`, `.fr-err` |
| FR-016 | En la pregunta 8, «Otro» abre el campo de texto y «No tengo recomendaciones» es excluyente en ambos sentidos | S10 §3 | manejador `change` de `[name=p8]`, `.fr-sub` |
| FR-017 | Se puede cerrar o posponer sin perder lo respondido: el borrador se guarda por reserva en `localStorage`; «Recordarme más tarde» la aplaza 30 minutos y la X deja la encuesta pendiente en Mis reservas y en Tu experiencia | S07 §3; S10 §4 | `kDraft`, `guardaBorrador`, `POSPONER_MIN`, `#frLater`, `#frEX` |
| FR-018 | **Una sola evaluación enviada por reserva**, con clave fija `fr-<código de reserva>` en `respuestas/{uid}`; si ya existe una completa se rechaza con un mensaje. Solo se evalúan reservas propias y los valores se validan antes de guardar | S10 §4, §6, §8; BR-037 | `guardar`, `evaluacionDe`, `abrirEvaluacion` |
| FR-019 | La evaluación guarda `evaluacionId`, `encuestaId`, `servicioId`, `origen`, `version`, `reservaId`, `usuarioId`, `recursoId`, `recurso`, `categoriaId`, `espacio`, `piso`, `fechaReserva`, `horaInicio`, `horaFin`, las 9 respuestas en campos propios (`estadoEspacio`, `recursosMobiliario`, `facilidadReserva`, `tiempoSuficiente`, `atencion`, `sinAtencion`, `satisfaccionGeneral`, `aspectosMejorar`, `otroAspecto`, `comentario`), el bloque `respuestas`, las marcas de tiempo (`iniciada`, `finalizada`, `enviada`), `completa`, `identificado:false` y `perfil.tipoUsuarioId` | S10 §6; [data-model](../../docs/architecture/data-model.md); BR-059 | `guardar` |
| FR-020 | Confirmación «¡Evaluación enviada con éxito!» con el espacio evaluado y las estrellas de la pregunta 7; al cerrar se refrescan Mis reservas y Tu experiencia | S10 §5 | `.fr-gracias`, `refrescarVistas` |
| FR-021 | Tener una encuesta pendiente **no bloquea** nuevas reservas: el módulo no envuelve `crearReserva` ni `validar` | S10 §4; BR-037 | Ausencia de envoltura en `fin-reserva.js` |
| FR-022 | En Mis reservas, cada reserva terminada sin evaluación muestra «Evaluar mi experiencia»; si ya la tiene, muestra las estrellas de la satisfacción general | S10 §4 | `marcarMis`, `.fr-cal`, `.fr-done` |
| FR-023 | En «Tu experiencia» la sección se titula **«Encuesta de experiencia del servicio de reserva de espacios»**, lista las reservas pendientes con su botón «Evaluar» y, sin pendientes, muestra «No tienes reservas por evaluar» con el número de evaluaciones ya enviadas. La encuesta automática no se lista como encuesta abierta | PDR-015, PDR-008; ux-guidelines | `seccionExperiencia`, `xEncAbierta`, `.fr-pend`, `[data-fr-ev]` |
| FR-024 | Dos íconos de acceso en «Tu experiencia» (F-19): «Diligenciar la valoración del servicio de reserva» + «(Obligatorio cada vez que utilices cualquiera de los servicios)», que es botón y muestra «N pendientes» solo si hay pendientes, y «Diligenciar «Encuesta de satisfacción general del CRAI-Biblioteca»» + «(1 vez al semestre)», que enlaza a `#encuesta-enc-general` | PDR-017 | `#frOb`, `.fr-obn`, `.fr-ob-gen` |
| FR-025 | Los botones «Siguiente» y «Enviar evaluación» van en verde `#1E7A4C` con texto blanco y foco visible, para que el texto se lea (corrige U-02) | PDR-016; design-system §Botones | `.fr-send` |
| FR-026 | Panel **«Resultados de experiencia - Reservas CRAI»** (pestaña `xevalres`, solo para los roles autorizados): reservas finalizadas, encuestas respondidas, participación, satisfacción general, estado de los espacios, facilidad de reserva, atención recibida y porcentaje de satisfechos; satisfacción por piso; satisfacción por espacio; distribución de calificaciones; aspectos por mejorar; evolución por semana o mes; tabla por espacio y detalle de reservas finalizadas con su estado de evaluación | S10 §7 | `TAB`, `panel`, `.fr-kpis`, `.fr-piso`, `.fr-pgrid`, `.fr-tab` |
| FR-027 | Filtros del panel: periodo predefinido, desde y hasta, espacio, piso, calificación y estado de la evaluación; el espacio y el piso también se filtran pulsando la tarjeta o la fila | S10 §7 | `F`, `periodo`, `#frPer`, `#frD`, `#frH`, `#frE`, `#frP`, `#frC`, `#frS` |
| FR-028 | Exportación a Excel (dos hojas: «Reservas y evaluaciones» y «Por espacio») y a CSV con los filtros aplicados, con nombre `resultados-experiencia-reservas-crai_<desde>_<hasta>` | S10 §7 | `exportar`, `#frXl`, `#frCsv` |
| FR-029 | El panel normaliza las evaluaciones de la versión anterior de 6 preguntas (`calificacion.general`, `limpieza`, `atencion`) y conserva sus preguntas marcadas inactivas; no se borra el histórico | S10 (no eliminar históricos); `.claude/rules/business-rules.md` | `evaluaciones`, `CRAI_ENC_FIN_RESERVA_V2` |
| FR-030 | Solo en entornos de demostración se puede generar un lote de evaluaciones ficticias (70 % de las reservas finalizadas), marcadas `demo:true` | Implementación; restricción de datos ficticios de `CLAUDE.md` | `demo`, `#frDemo` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Accesibilidad WCAG 2.1 AA: `<dialog>` con `aria-labelledby` y `aria-describedby`, `role="radiogroup"` por pregunta, `aria-label` «valor · etiqueta» en cada opción, `role="timer"` en la cuenta regresiva, `role="alert"` en los errores, foco al abrir y al confirmar, botones de 44 px y respeto de `prefers-reduced-motion` | IMPLEMENTED. Auditoría automática PENDING |
| NFR-002 | Contraste legible en los botones de avance de la evaluación (`#1E7A4C` con texto blanco) | IMPLEMENTED (PDR-016). Comprobado por estilo computado el 2026-12-04, sin script |
| NFR-003 | Celular: a 640 px o menos el modal ocupa la pantalla completa, con el cuerpo desplazable y sin desplazamiento horizontal de la página | IMPLEMENTED; capturas en t17 y t18 |
| NFR-004 | Privacidad: la evaluación se guarda `identificado:false` y solo conserva `perfil.tipoUsuarioId`; no duplica datos personales ya existentes (Ley 1581, BR-008) | IMPLEMENTED |
| NFR-005 | El panel es solo para el personal autorizado y no muestra datos personales: identifica las reservas por su código | IMPLEMENTED en el cliente; autorización en el servidor REQUIRED (SEC-04) |
| NFR-006 | La unicidad de una evaluación por reserva y la propiedad de la reserva deben re-validarse en el servidor | PENDING: previsto en `crai_evaluaciones_reserva.sql` (`UNIQUE reserva_codigo` y trigger), no ejecutado ([security.md](../../docs/engineering/security.md)) |
| NFR-007 | El disparo del aviso y de la encuesta no depende del reloj del dispositivo | IMPLEMENTED con la cabecera `Date` (aproximación, no un servicio de tiempo) |
| NFR-008 | Rendimiento del panel: `evaluaciones()` recorre todas las respuestas de todos los usuarios en cada repintado | Sin métrica definida (PENDING, R-04) |
| NFR-009 | Sin datos simulados: las cifras del panel salen de las reservas y las evaluaciones reales; las ficticias solo en la demo y marcadas | IMPLEMENTED |
| NFR-010 | El módulo usa su propio prefijo `fr-`, escapa con `esc()` todo dato interpolado y no modifica la base | IMPLEMENTED (ADR-005) |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-036 | Aviso 10 minutos antes del fin para reservas confirmadas o en curso, con notificación del navegador opcional | `tick`, `abrirAviso`, `notificar` (FR-001…FR-006) |
| BR-037 | Una única encuesta de 9 preguntas en 3 pasos por reserva realizada; espacio desde la reserva; no aplica a canceladas ni activas; pendientes 60 días; no bloquea nuevas reservas | `terminada`, `pendientes`, `abrirEvaluacion`, `guardar` (FR-009…FR-021) |
| BR-038 | Ventana automática una vez por visita y solo dentro de las 24 h siguientes al fin | `tick` (FR-012) |
| BR-008 | No exponer datos personales en vistas que no corresponden | `identificado:false`, panel por código de reserva (NFR-004, NFR-005) |
| BR-059 | Perfil único del encuestado: la evaluación solo copia `tipoUsuarioId` | `guardar` (FR-019) |
| BR-056 | Definición de CSAT y CES que consumen los indicadores de las preguntas 4 y 7 | Fuera de este módulo: spec `009-survey-engine` |

## Dependencias con otros módulos

Todo se monta por envoltura, sin modificar la base (ADR-005). El módulo se carga **después** de `modulos.js` y antes de `perfil-encuesta.js` (R-05).

- De la base: `S`, `S.mis`, `S.db`, `S.downloads`, `release`, `patchItem`, `allItems`, `get`, `esc`, `hm`, `fCorta`, `parseD`, `hoy`, `addDays`, `BASE` y `toast`.
- Envuelve: `renderMis` (botones en Mis reservas), `confirmacion` (bloque de notificaciones), `xListaEncuestas` (sección de «Tu experiencia»), `xEncAbierta` (las encuestas automáticas no se listan como abiertas) y `xBody` (cuerpo de la pestaña `xevalres`).
- Registra la pestaña en `TABS` con los roles de `XAN` y su descripción en `XLEAD`; usa `xServDeReserva` para el servicio asociado.
- Expone `window.CRAI_FIN_RESERVA` (`tick`, `abrirAviso`, `abrirEvaluacion`, `pendientes`, `evaluaciones`, `estado`, `_setOffset`) para pruebas, y `window.CRAI_ENC_FIN_RESERVA_V2` para la definición de la encuesta.

## Fuera de alcance

- Motor de encuestas, tipos de pregunta y fórmulas de CSAT, NPS y CES (BR-056) → [../009-survey-engine/spec.md](../009-survey-engine/spec.md).
- Encuesta general de satisfacción en 10 secciones (BR-058) y su límite semestral → [../014-general-survey/spec.md](../014-general-survey/spec.md).
- Perfil dinámico del encuestado (BR-059) → [../015-unified-profile/spec.md](../015-unified-profile/spec.md).
- Ciclo de la reserva, su fin y el registro de salida → [../003-reservation-booking/spec.md](../003-reservation-booking/spec.md) y [../005-checkin-attendance/spec.md](../005-checkin-attendance/spec.md).
- Informes del módulo de experiencia (PDF, indicadores, planes) → [../012-experience-reports/spec.md](../012-experience-reports/spec.md).
- Notificaciones con el navegador cerrado (correo o push desde el servidor): R-03, sin ADR aprobado.

## Supuestos

- **A1.** La lista de los 9 espacios con su piso está escrita en el módulo (`ESPACIOS`) en lugar de leerse del catálogo. Es la deuda heredada TD-001; una categoría nueva no aparecería en la encuesta ni en el panel.
- **A2.** La «hora del servidor» que pide S07 §2 se aproxima con la cabecera `Date` de la propia página, por no haber un servicio de tiempo disponible (decisión menor y reversible).
- **A3.** «Recordarme más tarde» aplaza 30 minutos y la invitación automática espera 4 segundos tras la carga: valores elegidos al implementar, sin fuente documental (sin BR asignada).
- **A4.** El borrador de la encuesta y la marca de aviso mostrado viven en `localStorage` como preferencias del visitante, dentro de `try/catch`, no como datos de negocio.
- **A5.** La pregunta 6 respondida «No recibí atención del personal» se guarda como `atencion:null` con `sinAtencion:true` y queda fuera del promedio de atención.

## Preguntas abiertas de esta spec

| Pregunta | Qué bloquea |
|---|---|
| **Q-009** | ¿El aviso de 10 minutos y la encuesta deben limitarse a reservas con ingreso registrado (check-in)? Hoy basta el estado y la hora de fin (FR-001, FR-009) |
| **Q-014** | El ícono dice «Obligatorio cada vez que utilices cualquiera de los servicios», pero BR-037 y S10 §4 exigen **no bloquear** nuevas reservas (U-06). Contradicción entre textos acordados: hay que decidir el texto o la regla (FR-021, FR-024) |
| **Q-013** | El segundo ícono se rotula «1 vez al semestre» y ninguna regla lo aplica (U-05, BR-060). El límite pertenece a [../014-general-survey/spec.md](../014-general-survey/spec.md) (FR-024) |
| PENDIENTE (sin Q asignada) | ¿Los 9 espacios de la encuesta y el panel deben leerse del catálogo de categorías en lugar de la lista fija del módulo (A1, TD-001)? |
| PENDIENTE (sin Q asignada) | ¿Los 30 minutos de «Recordarme más tarde» y la ventana de 24 h deben ser configurables por el CRAI, como el resto de los parámetros de `cfg/general` (A3)? |
| PENDIENTE (sin Q asignada) | ¿«No recibí atención del personal» debe excluirse del promedio de atención o contarse aparte como indicador de cobertura del servicio (A5)? |
