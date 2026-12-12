# Estado compartido de la consulta de disponibilidad

> Responsabilidad: modelo **conceptual** del estado que comparten los puntos de entrada, las dos vistas de resultados y el paso al formulario de reserva (spec 001). Se documenta cómo funciona hoy (`S.u` en `unificado.js`) sin imponer una librería. Las reglas citadas están en [../product/business-rules.md](../product/business-rules.md).

## Principio

Un único objeto de **consulta** (qué, cuándo, cuántos, dónde) es la fuente de verdad de todas las vistas. Las vistas **derivan** de la consulta y de la ocupación; no guardan copias propias. Cambiar de vista o de punto de entrada **no** reinicia la consulta.

```mermaid
flowchart LR
  E1[Buscador del inicio] --> Q((Consulta))
  E2[Menú «Reservar espacio»] --> Q
  E3[«Espacios por piso»] --> Q
  E4[Editar en resultados] --> Q
  Q --> D[Derivados:<br/>conjunto, evaluar,<br/>indicadores, alternativas]
  O[(Ocupación de la fecha)] --> D
  C[(Catálogo)] --> D
  D --> V1[Vista «Espacios disponibles»]
  D --> V2[Vista «Horario del día»]
  V1 --> SEL[Selección]
  V2 --> SEL
  SEL --> REC[Aceptación de recomendaciones]
  REC --> F[Formulario de reserva existente]
  F -->|confirmada| RESET[Limpiar selección y aceptación]
```

## Estados

| Estado | Campo actual | Responsabilidad | Origen | Valor inicial |
|---|---|---|---|---|
| Fecha | `S.u.fecha` (se replica en `S.f.fecha`) | Día consultado | Usuario | Hoy, o el siguiente día de servicio si ya no queda 1 h (`defaults()`) |
| Hora inicial y final | `S.u.ini`, `S.u.fin` (minutos) | Rango pedido | Usuario o selección en la grilla | Próxima franja de 15 min, por 1 h, dentro del horario |
| Personas | `S.u.pers` | Capacidad mínima requerida | Usuario | 1 |
| Tipo de espacio | `S.u.cat` | Categoría concreta (opcional) | Buscador, menú o piso | Vacío (todos) |
| Grupo activo | `S.u.grupo` | Pestaña Todos, Salas, Uso individual, Capacitaciones o Zonas | Usuario | Vacío (Todos) |
| Piso | `S.u.pisos[]` | Filtro secundario | «Más filtros» | [] |
| Características y equipamiento | `S.u.carac[]` | Filtro secundario (incluye accesibilidad `k-acc` si hay datos) | «Más filtros» | [] |
| Solo disponibles | `S.u.soloDisp` | Relevancia | Interruptor | `true` |
| Vista activa | `S.u.modo` | `'lista'` o `'horario'` | Selector | `'lista'` |
| Tipos expandidos | `S.u.abiertos{}` | Expansión progresiva por tipo | Usuario | {} |
| Recurso seleccionado | `S.u.sel = {recursoId, fecha, ini, fin}` | Candidato a reservar | Lista o grilla | null |
| Aceptación de recomendaciones | `S.u.rec = {recursoId, fecha, t}` | Permiso para confirmar (BR-021) | Modal de recomendaciones | null |
| Ocupación cargada | `S.u.ocupOk` (fecha cuya ocupación ya llegó) | Evitar mostrar «disponible» antes de tener datos | Suscripción `ocupacion` | null |
| Mensaje de la grilla | `S.u.gridMsg` | Resultado de pulsar una franja (ok o advertencia) | `clicGrilla` | null |
| Aviso | `S.u.aviso` | Mensaje de validación de la consulta | `validarQ` | '' |
| Edición o filtros abiertos | `S.u.editar`, `S.u.masFiltros`, `S.u.menu`, `S.u.buscado` | Estado de la interfaz | Usuario | false |
| Selección del formulario | `S.sel` (base) | Rango y recurso en el panel de reserva | `formReserva()` copia `S.u.sel` | null |

### Datos derivados (no se guardan)

- `qAct()`: la consulta lista para evaluar.
- `conjunto(q)`: tipos y recursos que cumplen los criterios estáticos (capacidad, duración mínima y máxima, anticipación, piso, características) y los tipos **excluidos con motivo** (`motivoTipo`: `cap`, `max`, `min`, `ant`).
- `evaluar(q)`: estado de cada recurso en todo el rango (`estadoRango`, BR-004). Totales `tot`, `disp`, `occ`, `nop`, que son los indicadores, y libres por tipo.
- `alternativas(ev, q)`: hasta 6 horas cercanas con recursos libres para la misma duración, otros tipos con libres y el siguiente día de servicio.
- Restricciones aplicables: `catInfo(cid)` (capacidad máxima, duraciones, aprobación, piso, características).

## Eventos que cambian el estado

| Evento | Cambios | Invalidaciones |
|---|---|---|
| Buscar o aplicar (inicio o edición) | Fecha, horas, personas, tipo, filtros; `buscado=true`; hash `#buscar` | Si la selección deja de cumplir la consulta, se descarta |
| Cambiar fecha | `fecha`; suscripción a la ocupación de la nueva fecha (`setFecha`); `ocupOk=null` hasta recibir datos | Selección y aceptación de otra fecha |
| Elegir en el menú «Reservar espacio» | `cat` y `grupo`; conserva fecha, horas y personas compatibles; **no ajusta la duración en silencio** (S05 §10) | — |
| Cambiar grupo o pestaña | `grupo` | Ninguna (no reinicia la búsqueda) |
| Cambiar vista | `modo` | Ninguna: se conservan consulta, grupo y selección válida |
| Pulsar una franja en el horario | Si cabe la duración: `ini`, `fin`, `sel` y mensaje ok. Si supera el máximo: advertencia con botón de ajuste. Si choca con el cierre: advertencia | Selección anterior |
| Seleccionar en la lista | `sel` | Aceptación si es otro recurso o fecha (`recOk` compara recurso y fecha) |
| Aceptar recomendaciones | `rec` | — |
| Llega ocupación nueva (otro usuario reservó) | Derivados recalculados; si la selección ya no está libre: aviso «Ese horario acaba de ocuparse», `sel=null` | Selección |
| Confirmar reserva | Se crea la reserva; `sel=null`, `rec=null` | — |
| Cerrar el panel | `S.sel=null`; se vuelve a resultados con la consulta intacta | — |

## Ciclo de vida y persistencia

- **Vida:** el estado vive **en memoria** durante la sesión de la pestaña. Se conserva al navegar entre `#inicio`, `#buscar`, `#mis-reservas`… porque `S.u` es global.
- **Persistencia:** **no** se guarda en URL, `sessionStorage` ni en la base. Al recargar la página se reinicia a `defaults()`. La preferencia de vista de la demo sí se guarda (`craiDemoVista`). Es una decisión abierta para la spec 001: ver FR-015.
- **Sincronización:** la ocupación y el catálogo llegan por suscripción en tiempo real. Cada cambio recalcula los derivados (`schedule()` → `refresh()` → `uRefresh()`).
- **Concurrencia:** la disponibilidad mostrada es optimista. La garantía final la da `claim` con *lease* al confirmar (BR-006). En producción debe darla el servidor (ADR-004, ADR-006).

## Reglas de diseño para cualquier implementación futura

1. Una sola consulta compartida. Las vistas son proyecciones.
2. La selección siempre se revalida contra la consulta y la ocupación actuales antes de pasar al formulario y al confirmar.
3. La aceptación de recomendaciones está ligada al recurso y la fecha seleccionados, y se registra en la reserva con su versión.
4. Ningún cambio de vista ni de pestaña borra la consulta.
5. Ningún ajuste de duración u horario ocurre sin informar al usuario.
6. Mientras la ocupación de la fecha no haya llegado, no se muestra nada como «disponible».
