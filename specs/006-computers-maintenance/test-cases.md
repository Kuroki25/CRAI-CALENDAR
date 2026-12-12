# Spec 006 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/plataforma/index.html` por `file://` con Playwright (Chromium), CDN y fuentes externas bloqueadas, escritorio de 1366 × 900 e iPhone 13 emulado. jsPDF 2.5.1 debe servirse localmente (como hace `t24.js`), nunca desde el CDN. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real de los 40 computadores (sin datos personales) y datos **ficticios** para personas, reportes y casos. Nunca datos de la versión publicada ni datos personales reales.
>
> **Evidencia:** no existe ningún script en `references/verification-evidence/` (t1…t28) que cubra códigos de barras, etiquetas o mantenimiento. La columna «Evidencia existente» va vacía en todos los casos.
>
> Selectores reales, verificados por grep sobre `references/original-prototype/prototipo-unificado/js/` y `css/estilos.css`:
> - ficha del equipo: `#dlg`, `#dlg .db`, `.bcwrap`, `svg.bc`, `#fRep`;
> - Mis reservas: `#mislist [data-code]`, `[data-rep]`;
> - solicitud: `#xcf`, `#xcK`, `#xcS`, `#xcMant`, `#xcEq`, `#xcBar`, `#xcBarMsg`, `input[name="xfalla"]`, `#xcCausas input[data-g="hw"]`, `#xcCausas input[data-g="sw"]`, `#xcX`, `#xcL`, `#xcGo`, `#xce`;
> - personal: `#chkForm`, `#chkCode`, `#chkOut`, `[data-vr]`, `[data-vc]`;
> - administración: `#rG`, `#newRec`, `#xLbl`, `#xCauE`;
> - caso: `#xmOff`, `#xmOn`, `#xmT`, `#xmD`, `#xmG`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Leer la colección `recursos` del runtime y filtrar `categoriaId === 'c-puesto-pc'` con `activo !== false` | 40 recursos `r-pc-01`…`r-pc-40`; todos con `ubicacionId: 'u-p2'`, `capacidad: 1`, `duracionMinMin: 30`, `duracionMaxMin: 120`, `anticipacionDias: 7`; los 40 `codigo` de `PC-01` a `PC-40` sin repetidos | — |
| TC-002 | AC-002 | Sobre los mismos 40 recursos, contar `codigoBarrasProvisional` | 32 en `false` y 8 en `true`, correspondientes a PC-04, PC-11, PC-13, PC-23, PC-25, PC-28, PC-31 y PC-38; todos con `codigoBarras` no vacío | — |
| TC-003 | AC-003 | Abrir la ficha de `r-pc-04`; luego ir a `#solicitud`, elegir «Solicitud de mantenimiento» en `#xcK` y leer las opciones de `#xcEq` | En `#dlg .db` aparece la nota de código provisional; la opción de `r-pc-04` en `#xcEq` termina en «Código de barras pendiente» | — |
| TC-004 | AC-004 | Entrar como personal a Administración › «Espacios, puestos y equipos»; abrir `#newRec` y revisar la tabla | El formulario tiene el campo «Código de barras (inventario)»; la columna «Código de barras» muestra «Provisional» en los 8 equipos pendientes | — |
| TC-005 | AC-005 | Editar `r-pc-05` y poner el código de barras de `r-pc-06`; guardar. Repetir con una cadena de 41 caracteres | Ambos guardados fallan con «Ese código de barras ya está asignado a otro recurso.» y con el mensaje de formato; el recurso no cambia | — |
| TC-006 | AC-006 | Editar `r-pc-04`, poner un código ficticio nuevo (por ejemplo `900001`) y guardar; abrir su ficha | `codigoBarrasProvisional` queda en `false`; la ficha ya no muestra la nota de código provisional | — |
| TC-007 | AC-007 | Abrir la ficha de `r-pc-01` y leer el SVG de `.bcwrap`; recalcular en la consola el dígito de control de `c128bars('115327')` | El SVG tiene `role="img"` y `aria-label` que contiene `115327`; el `<span>` muestra `115327`; el patrón empieza en el símbolo de start B y el penúltimo símbolo es el dígito de control módulo 103 | — |
| TC-008 | AC-008 | Abrir la ficha de cualquier computador | Bloque «Código de barras» con el símbolo y el número, y el botón `#fRep` «Reportar falla técnica» | — |
| TC-009 | AC-009 | Como personal, en «Espacios, puestos y equipos» con `#rG` en «Todas», pulsar `#xLbl` con jsPDF servido localmente | Se descarga `etiquetas-codigo-barras-crai.pdf`; con el catálogo vigente los únicos recursos con `codigoBarras` son los 40 computadores, así que el PDF trae 40 etiquetas en 2 hojas (24 + 16); en auditoría queda «Generó etiquetas de código de barras» con «40 recursos» | — |
| TC-010 | AC-010 | Poner `#rG` en un grupo cuyos recursos no tengan código de barras y pulsar `#xLbl` | No hay descarga y aparece el aviso «No hay recursos con código de barras en esta selección.» | — |
| TC-011 | AC-011 | Abrir la ficha de `r-pc-20` y pulsar `#fRep` | `#dlg` se cierra, la ruta pasa a `#solicitud`, `#xcK` vale `mantenimiento`, `#xcMant` visible, `#xcEq` con `r-pc-20` y `#xcS` con el servicio de equipos | — |
| TC-012 | AC-012 | Con datos ficticios, crear reservas de `r-pc-20` en estados `confirmada`, `pendiente` y `cancelada`; abrir Mis reservas | `[data-rep]` existe solo en la tarjeta de la reserva `confirmada`; no aparece en las otras ni en reservas de recursos sin código de barras | — |
| TC-013 | AC-013 | En `#solicitud` con tipo mantenimiento, escribir en `#xcBar` el número de barras de PC-20; luego escribir `PC-20`; luego `000000` | En los dos primeros casos `#xcEq` queda en `r-pc-20` y `#xcBarMsg` dice «Equipo identificado: PC-20 · Computador 20»; en el tercero dice «No encontramos un equipo con ese código. Elígelo de la lista.» | — |
| TC-014 | AC-014 | Marcar «Hardware (físico)» en `input[name="xfalla"]`; luego «Hardware y software»; luego «No estoy seguro» | Con hardware solo aparece el grupo `data-g="hw"` con 10 casillas; con las otras dos opciones aparecen los dos grupos, con 10 y 8 casillas, y las casillas ya marcadas se conservan | — |
| TC-015 | AC-015 | Enviar `#xcf` con tipo mantenimiento sin equipo, sin tipo de falla y sin causas ni descripción | No se crea ningún caso; `#xce` lista los tres mensajes del AC-015 | — |
| TC-016 | AC-016, AC-017 | Completar el reporte de PC-20 con dos causas de hardware, sin escribir descripción, autorizar datos y enviar | Se muestra un radicado con el formato `CRAI-AAAA-NNNNN`; el caso guardado tiene `tipo: 'mantenimiento'`, `equipo.recursoId = 'r-pc-20'`, `equipo.codigo`, `equipo.codigoBarras`, `falla = 'hardware'`, `causasHw` con las dos causas y `descripcion` que empieza por «Falla reportada: » | — |
| TC-017 | AC-018 | Poner una dirección ficticia en `cfg/experiencia.correoSoporte`; crear un caso de mantenimiento; leer la cola de correo | Hay un mensaje con asunto `[MANTENIMIENTO CRAI] Caso <radicado> – PC-20 Computador 20` en estado de cola; ningún mensaje figura como enviado y `correoEstado` sigue en `no_configurado` | — |
| TC-018 | AC-019, AC-020 | Como personal, en Administración › «Reservas y asistencia» escribir el código de barras de PC-20 en `#chkCode` y validar, con una reserva vigente ficticia y un caso abierto de ese equipo | `#chkOut` muestra el símbolo, «Equipo», «Estado», «Reserva vigente», «Reservas de hoy» y «Fallas abiertas» con el radicado; existen `[data-vr]` y `[data-vc]`. En la ficha pública del mismo equipo no aparece ningún nombre | — |
| TC-019 | AC-021, AC-022 | Abrir el caso de mantenimiento de PC-20 con una reserva activa desde hoy; pulsar `#xmOff` y confirmar; luego buscar computadores en un horario libre y forzar el formulario sobre `r-pc-20` | El aviso de confirmación menciona 1 reserva activa; `recursos/r-pc-20.estado = 'mantenimiento'`; la conversación recibe la nota de mantenimiento; PC-20 no figura como disponible, su celda se describe «en mantenimiento» y el intento de reserva falla con «El recurso no está disponible para reservas en este momento.» | — |
| TC-020 | AC-023 | En el mismo caso, pulsar `#xmOn` | `recursos/r-pc-20.estado = 'activo'`; la conversación recibe «El equipo PC-20 fue revisado y está disponible de nuevo.»; el equipo vuelve a aparecer como disponible | — |
| TC-021 | AC-024 | En el caso, pulsar `#xmG` sin elegir `#xmT`; luego elegir una causa, escribir en `#xmD` y guardar | Primero aparece «Selecciona la causa confirmada.»; después el caso muestra «Diagnóstico técnico» con esa causa y su texto, solo en la vista del personal | — |
| TC-022 | AC-025 | Con tres casos ficticios de mantenimiento en dos equipos, generar el informe «11. Informe de mantenimiento de equipos» | El informe trae las tablas Resumen, Por equipo (con el código de barras), Causas señaladas y Reportes; «Reportes» = 3 y «Equipos con reportes» = 2 | — |
| TC-023 | AC-026 | Leer `marca` y `modelo` de los 40 computadores y revisar la ficha y la tabla de recursos | Los 80 valores son «Por definir»; ninguna vista los presenta como característica del equipo | — |
| TC-024 | AC-027 | En iPhone 13 emulado, abrir la ficha de un computador y el reporte de falla | `document.documentElement.scrollWidth ≤ window.innerWidth`; `.bcwrap` cabe en su contenedor; sin errores de página | — |

## Regresión

Entran en la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos) los casos que protegen la identidad del equipo y la imposibilidad de reservar un equipo averiado:

- **TC-002** (los 8 provisionales siguen marcados),
- **TC-013** (identificación por código de barras),
- **TC-016** (el reporte crea el caso con el equipo y las causas),
- **TC-019** (retirar de reservas deja el equipo no reservable),
- **TC-020** (habilitar tras reparación lo devuelve a disponible).

Los demás son casos de verificación puntual. TC-009 y TC-022 dependen de jsPDF servido localmente y no deben ejecutarse contra el CDN.
