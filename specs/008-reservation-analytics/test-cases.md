# Spec 008 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://` con Playwright (Chromium), **CDN y fuentes externas bloqueadas**, escritorio 1366 × 900 e iPhone 13 emulado. Para TC-019 y TC-024 (Excel) hay que permitir el CDN de SheetJS o servir `xlsx.full.min.js` localmente; TC-025 exige el CDN bloqueado. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** los de la demo, ficticios y rotulados como tales, más reservas sembradas por `claude.use('db')` con nombres inventados. **Nunca datos personales reales** (BR-008, SEC-06). Los casos con cifras exactas se siembran con un conjunto controlado, no con la demo completa.
>
> **Ninguna evidencia conservada cubre esta spec.** `t22` recorre `xresumen` (experiencia), no `resumen`.
>
> Selectores reales, verificados por grep sobre `js/base.js` y `js/modulos.js`:
> - acceso: `#snav button[data-t="resumen"]`, `#snav button[data-t="calendario"]`, `#atools`, `#abody`;
> - filtros: `#dD`, `#dH`, `#dP`, `#dPi`, `#dC`, `#dR`, `#dT`, `#dA`, `#dPers`;
> - exportación: `#xCsv`, `#xXls`;
> - indicadores y gráficas: `.kpis .kpi b`, `.kpis .kpi span`, `.charts .chart h3`, `.chart p`, `.hbar .l`, `.hbar .v`, `svg[role="img"]`, `rect title`, `ul.legend li`, `.empty`, `.note`, `.xh2`;
> - calendario: `#sgrid`, `#cF`, `#cI`, `.grow .gres`, `.c.c-res`, `.c[data-rid]`, `#dlg`, `.kv`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Asignar rol `atencion` en `roles/{uid}`; abrir `#admin`; leer `#snav` | Existe `[data-t="calendario"]`; **no** existe `[data-t="resumen"]`. Con rol `admin`, existen ambos y la pestaña inicial es `resumen` | — |
| TC-002 | AC-002 | Sembrar reservas los días 14, 15 y 16; fijar `#dD` = día 1 y `#dH` = día 15 | «Total de reservas» = 2; cambiar `#dH` al día 16 lo lleva a 3 | — |
| TC-003 | AC-003 | Elegir `#dPi` = 3 y `#dC` = `c-zona-av`; leer los indicadores antes y después | Los indicadores cambian sin navegar; `dashFiltrar().length` coincide con «Total de reservas» | — |
| TC-004 | AC-004 | Elegir `#dR` = un cubículo; periodo de un día de servicio; calcular `capMin` esperado | `capMin().tot` = `cierreMin − aperturaMin` de ese recurso; la utilización usa ese denominador | — |
| TC-005 | AC-005 | Elegir `#dP` = «Semestre actual» en un mes anterior a julio | `#dD` = `AAAA-01-01`, `#dH` = `AAAA-06-30`; el cuerpo se repinta | — |
| TC-006 | AC-006 | Periodo de tres meses; cambiar `#dA` de `dia` a `mes` | El primer `.chart h3` dice «Reservas por mes»; hay 3 barras con etiquetas `AAAA-MM` | — |
| TC-007 | AC-007 | Sembrar 1 reserva por cada estado (`confirmada`, `en_curso`, `finalizada`, `pendiente`, `cancelada`, `rechazada`, `inasistencia`) | `.kpis .kpi b` = 7, 3, 1, 1, 1, 1 en Total, Confirmadas, Pendientes, Canceladas, Rechazadas e Inasistencias | — |
| TC-008 | AC-008 | Añadir una reserva `justificada` al conjunto anterior | «Inasistencias» sigue en 1; «Total de reservas» sube a 8 | — |
| TC-009 | AC-009 | Un solo recurso 7:00–21:00, periodo de un día de servicio, una reserva confirmada de 2 h | «Utilización» = `14.3%` | — |
| TC-010 | AC-010 | Reserva en curso en el piso 3; fijar `#dPi` = 1 | «Ocupados ahora» ≥ 1 (el indicador ignora el filtro); se documenta como comportamiento actual | — |
| TC-011 | AC-011 | Periodo con datos; listar los `.charts .chart h3` | Ocho títulos en el orden de FR-009, cada uno con su `p` explicativo | — |
| TC-012 | AC-012 | Un recurso con 3 reservas, 2 canceladas y 1 finalizada de 1 h | «Espacios con mayor demanda» le asigna 3; su porcentaje en «Espacios con menor utilización» corresponde solo a 60 min | — |
| TC-013 | AC-013 | 3 reservas ya iniciadas en el periodo, una de ellas `inasistencia` | El `p` de «Cancelaciones e inasistencias» contiene «Tasa de inasistencia del periodo: 33.3%» | — |
| TC-014 | AC-014 | 4 reservas de sala en grupo: 1 cancelada; 2 con `checkin.asistentes` 5 y 3 y `personas` 8 y 6; 1 en `inasistencia` | En el bloque tras `.xh2` «Salas grupales»: utilizadas = 2, asistieron = 8, tasa de uso = `66.7%`, asistencia frente a lo declarado = `57.1%` | — |
| TC-015 | AC-015 | Registrar una llegada sin número de asistentes | La `.note` del bloque menciona «1 llegada(s) se registraron sin número de asistentes.» | — |
| TC-016 | AC-016 | Leer la gráfica «Personas declaradas frente a asistentes, por sala» | `svg[role="img"]` con dos `rect` por sala y `ul.legend li` con «Declaradas» y «Asistieron» | — |
| TC-017 | AC-017 | Periodo sin reservas (por ejemplo, un rango de hace dos años) | `.empty` con «Aún no hay reservas en este periodo»; cada gráfica con `.note` «Sin datos en el periodo.» | — |
| TC-018 | AC-018 | Periodo con 3 reservas; pulsar `#xCsv`; leer el archivo descargado | Nombre `crai-reservas_{desde}_{hasta}.csv`; primer carácter `﻿`; 19 columnas en el encabezado; 3 filas; valores entrecomillados; separador CRLF | — |
| TC-019 | AC-019 | Con SheetJS disponible, pulsar `#xXls`; abrir el libro | Una hoja llamada `Reservas`, mismas 19 columnas y 3 filas que TC-018 | — |
| TC-020 | AC-020 | Exportar CSV con `#dPers` apagado y luego encendido; revisar la pestaña Auditoría | Sin la casilla no hay Nombre, Identificación ni Correo; con la casilla aparecen al final y la auditoría registra «Exportó reservas» con «csv 3 filas con datos personales» | — |
| TC-021 | AC-021 | Periodo sin reservas; pulsar `#xCsv` | Ninguna descarga; aviso «No hay reservas en el periodo seleccionado.» | — |
| TC-022 | AC-022 | En `calendario`, pulsar una `.c[data-rid]`; luego revisar la grilla pública y los resultados del flujo unificado con las mismas reservas | `#dlg` abierto con `.kv` que incluye Usuario, Correo y Motivo; en las vistas de usuario, ningún nombre, correo ni identificación | — |
| TC-023 | AC-023 | Cambiar `#cI` a 60 y `#cF` al día siguiente | `#sgrid` repintado; `.grow .gres` lista todos los recursos activos ordenados por código; `ul.legend li` con los siete estados | — |
| TC-024 | AC-024 | Recorrer `#abody` buscando metas o colores condicionales por indicador | Ningún texto de meta ni clase de semáforo en `.kpi`; los umbrales solo aparecen como texto explicativo (ver pregunta 1 de la spec) | — |
| TC-025 | AC-025 | Bloquear el CDN; abrir el resumen; pulsar `#xXls` y luego `#xCsv` | Aviso «No se pudo cargar el generador de Excel.»; el panel sigue pintado; el CSV se descarga | — |
| TC-026 | AC-026 | Abrir el resumen en iPhone 13; medir `scrollWidth` frente a `innerWidth`; inspeccionar los SVG | `document.scrollingElement.scrollWidth ≤ window.innerWidth`; cada `svg` con `role="img"` y cada `rect` con `title` | — |
| TC-027 | AC-027 | Unitaria: con un conjunto fijo de reservas serializado, ejecutar `dashFiltrar`, `capMin`, `pct`, `periodo` y las agregaciones de `salasGrupales` y comparar con los valores esperados | Diferencia 0 en los diez indicadores y en las series de las ocho gráficas | — |

## Regresión

Los [escenarios de regresión mínimos](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos) **no incluyen hoy ningún caso de F-09**. Se propone incorporar TC-018 y TC-019 como el escenario 12 de S01 §23 («Se genera un reporte de reservas por período»), junto con TC-020 por su impacto en datos personales y TC-022 por la frontera de privacidad (BR-008). TC-027 es la prueba que sostiene el criterio 3 de equivalencia funcional y debería correr en cada cambio que toque `bResumen`, `capMin` o `salasGrupales` (tarea T-023).
