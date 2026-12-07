# Spec 002 · Catálogo administrable y disponibilidad en franjas de 15 minutos

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo (catálogo de 63 recursos activos y motor de franjas). **No implementadas** las vistas de calendario por semana y por mes (FR-023, Q-027); **no modelados** los festivos y cierres (FR-024, Q-025) |
| Verificación | F-01 figura como **Reportada** en [../../docs/product/project-status.md](../../docs/product/project-status.md): la documentación del 2026-12-03 dice que se probó, pero **los scripts no se conservaron**. Solo AC-005 y AC-006 tienen evidencia conservada (t9, t11 y t2) |
| Aprobación | PDR-004 (catálogo real) y PDR-007 (agrupación visible) APPROVED. El resto del comportamiento: **PENDING** |
| Fuente | `references/source-documents/01-crai-reserva-plataforma.txt` (S01 §5, §6, §7, §8, §10, §17) y `00-contexto-completo-2026-12-03.md` (S00 §7, §8) |
| Código | `references/original-prototype/prototipo-unificado/js/base.js`; datos en `references/original-prototype/paquete-CRAI-Reserva-UAO/datos/catalogo.json` |
| Modelo de datos | [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) («Catálogo y configuración») |

## Principio

**Nada de lo que el usuario ve está escrito en el código: el catálogo es dato administrable y la disponibilidad se calcula desde la ocupación real, en franjas de 15 minutos** (S01 §7, §17).

## Problema

La especificación original pide dos cosas que condicionan todo el módulo de reservas:

- **Configuración dinámica** (S01 §17): crear, modificar, desactivar y eliminar lógicamente ubicaciones, pisos, categorías, subcategorías, espacios, equipos, características, tipos de usuario, formularios, campos, horarios, políticas y motivos, *sin conocimientos de programación*. «Si el CRAI incorpora una nueva sala en el cuarto piso, el administrador debe poder crearla desde el panel y habilitarla inmediatamente para reservas. No dejar categorías o recursos escritos directamente en el código.»
- **Disponibilidad real** (S01 §7): «La disponibilidad debe calcularse desde la base de datos y actualizarse después de cada operación. No utilizar horarios simulados como solución definitiva.»

No hubo un cambio de comportamiento: esta spec documenta el motor que ya existe y deja explícitas sus dos brechas (FR-023 y FR-024).

## Flujo

```mermaid
flowchart LR
  subgraph CAT["Catálogo (administrable)"]
    U[ubicaciones<br/>3 pisos] --> R[recursos<br/>63 activos]
    G[grupos<br/>5, 1 inactivo] --> K[categorias<br/>17, 9 activas]
    K --> R
    KK[caracteristicas 8] --> R
    CF[("cfg/general<br/>7:00–21:00 · L–S")]
  end
  CAT --> F["C() / act() / filtrados()<br/>borrado lógico + filtros"]
  OC[("ocupacion · un registro por recurso y fecha<br/>slots HHMM → rid, estado")] --> SB
  CF --> SB
  F --> SB["stBase(r, fecha, m)<br/>estado de una franja de 15 min"]
  SB --> PR["PRI / stCell<br/>prioridad por columna"]
  SB --> RF["rangeFree(r, fecha, a, b)<br/>libre en todo el rango"]
  PR --> GR["renderGrid()<br/>grilla del día"]
  RF --> V["validar() · claim()<br/>spec 003"]
  GR --> FI["ficha()"]
```

```mermaid
stateDiagram-v2
  [*] --> Evaluar: stBase(recurso, fecha, minuto)
  Evaluar --> blk: franja con estado bloqueado
  Evaluar --> mnt: recurso en mantenimiento o franja en mantenimiento
  Evaluar --> res: franja con reserva confirmada o en curso
  Evaluar --> pend: franja con solicitud pendiente
  Evaluar --> na: recurso no activo, fuera de horario o día sin servicio
  Evaluar --> past: fecha u hora ya pasadas
  Evaluar --> ok: disponible
  note right of blk
    Prioridad PRI (BR-003): blk, mnt, res, pend, na, past, ok
  end note
```

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa. El código citado vive en `base.js` si no se dice otro archivo.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | El catálogo vive en colecciones administrables (`ubicaciones`, `grupos`, `categorias`, `caracteristicas`, `recursos`, `tiposUsuario`) y en el documento `cfg/general`. Ninguna categoría, recurso, piso ni característica está escrita en el código de la interfaz | S01 §17 | `colMap` y los `onSnapshot` de `init()`; `S.col`, `S.cfg` |
| FR-002 | Jerarquía del catálogo: un recurso pertenece a una **categoría** (tipo de espacio) y a una **ubicación** (piso); cada categoría pertenece a un **grupo visible** | S01 §5; PDR-007 | `recInfo` |
| FR-003 | Toda lectura aplica **borrado lógico**: `C()` descarta los registros con `eliminado` y `act()` descarta además los `activo === false`. Eliminar es marcar, no borrar: el histórico y las estadísticas se conservan | S01 §17 («desactivar y eliminar lógicamente») | `C`, `act`; mensaje «dejará de mostrarse. El historial y las estadísticas que lo usan se conservan» |
| FR-004 | Un recurso solo se muestra al usuario si él, su categoría y su grupo están activos y no eliminados (cascada de visibilidad) | Implementación (sin BR asignada) | `filtrados` |
| FR-005 | El conjunto visible se ordena por piso y luego por código, con orden numérico natural | Implementación | `sorted`, `filtrados` |
| FR-006 | Cada recurso declara código, nombre, categoría, ubicación, capacidad, duración mínima y máxima, anticipación, aprobación, estado, características, descripción, equipamiento, reglas, responsable, fotografía y datos de equipo; la ficha los muestra con su horario y su estado en texto | S01 §8 | `ficha`, `CRUD.recursos` |
| FR-007 | Las características son catálogo propio con ícono; se muestran como íconos en la fila de la grilla y como lista en la ficha, siempre con su nombre accesible | S01 §6, §7 | `ico`, `feat` en `renderGrid`, `ficha` |
| FR-008 | Los grupos y las categorías aportan los **campos adicionales** del formulario de reserva (`campos[]`), definidos como dato, no como código | S01 §17; BR-019 | `camposDe`, `campoHTML` |
| FR-009 | `cfg/general` define el horario general (`aperturaMin` 420, `cierreMin` 1260, `dias` 1–6), `toleranciaMin`, `cancelacionMinAntes`, `entreReservasMin` y los `motivos`; `cfg()` es el único punto de lectura de esos parámetros | S00 §8 | `cfg()`, `bPoliticas`, `saveCfg` |
| FR-010 | Una ubicación, grupo, categoría, característica, tipo de usuario o recurso creado o reactivado en administración aparece en las vistas públicas **sin cambiar código**, por la suscripción en vivo al catálogo | S01 §17 | `onSnapshot` + `schedule`; `renderGrupos`, `renderFiltros`, `renderGrid` |
| FR-011 | Los tipos de usuario son catálogo con anticipación y cupos por día y por semana, como valores iniciales editables (su aplicación al reservar es `003/FR`) | PDR-009; S01 §10 | `CRUD.tiposUsuario`, `act('tiposUsuario')` |
| FR-012 | El día se divide en franjas de **15 minutos**; la clave de cada franja es `HHMM` y un rango se expande con `keysRange` | BR-001 | `BASE`, `key`, `keysRange` |
| FR-013 | El estado de una franja se resuelve en un único punto: recurso en mantenimiento, recurso con estado distinto de `activo`, fuera del horario o del día de servicio, franja ocupada (`pendiente`, `reservado`, `bloqueado`, `mantenimiento`), hora pasada o disponible | BR-002, BR-003, BR-007 | `stBase` |
| FR-014 | Al agrupar franjas en columnas de 15, 30 o 60 minutos, la columna toma el estado de **mayor prioridad** de las franjas que contiene | BR-003 | `PRI`, `stCell` |
| FR-015 | El horario de servicio es el general de `cfg/general`, y cada recurso puede declarar `aperturaMin`, `cierreMin` y `dias` propios que lo reemplazan. Ningún recurso del catálogo del 2026-12-04 usa horario propio (ver A2) | BR-002; S01 §10 | `ap`, `ci`, `dias`; campos del formulario «Abre (vacío = horario general)» |
| FR-016 | La ocupación de cada recurso y fecha vive en un único registro `ocupacion/{recursoId}__{fecha}` con el mapa `slots: {HHMM: {rid, estado}}`; se lee por suscripción a **una sola fecha** (al cambiarla se vuelve a suscribir) y se escribe siempre a través de la misma operación con *lease* | BR-005, BR-006 | `subOcup`, `opOcup`, `claim`, `release`, `restate` |
| FR-017 | Un recurso está libre en un rango solo si **todas** sus franjas están disponibles y el rango es positivo. Es la función que consume la consulta unificada (`001/FR-011`) y la validación de la reserva | BR-004 (spec responsable: 001) | `rangeFree`, `anyFree` |
| FR-018 | La grilla del día presenta filas por recurso y columnas por franja, con el encabezado de recurso y la fila de horas fijos, desplazamiento horizontal interno, leyenda visible de los siete estados y cada celda como botón con `aria-label` de recurso, horario y estado; las celdas no disponibles quedan deshabilitadas | S01 §7 | `renderGrid`, `legend`, `.c-ok`…`.c-past` en `css/estilos.css` |
| FR-019 | El rango de columnas va de la apertura mínima al cierre máximo de los recursos mostrados y se recorta al horario pedido en la consulta | Implementación | `renderGrid` (`Math.min(...recs.map(ap))`) |
| FR-020 | El intervalo de la grilla es configurable en 15, 30 o 60 minutos sin cambiar la granularidad real. Hoy el flujo unificado lo fija en 15 (`S.f.intervalo = BASE`) y el selector público de la base (`#intv`) ya no se alcanza; el intervalo configurable sobrevive en «Calendario de reservas» (`#cI`). El valor `cfg.intervaloMin` **no se lee** (ver preguntas abiertas) | BR-001; S01 §7 | `#intv`, `#cI`, `S.f.intervalo`; `unificado.js` línea 79 |
| FR-021 | La disponibilidad se actualiza en vivo: cada cambio en `ocupacion` repinta la grilla, y un temporizador de 60 s la repinta para que las franjas que pasan cambien a «hora pasada» | S01 §7 | `subOcup` → `schedule`; `setInterval` en `init()` |
| FR-022 | Los estados de carga y vacío son explícitos y distinguen la causa: «Consultando la disponibilidad…», «Aún no hay recursos configurados», «Ningún recurso cumple estos filtros» y el aviso de que no es posible conectar con la base de datos | Implementación | `renderGrid`, `banner` en `init()` |
| FR-023 | **No implementado.** Las vistas de calendario por **semana** y por **mes** que pide la especificación original no existen: solo hay vista de día (grilla de franjas). Falta confirmar si siguen requeridas | S01 §7; Q-027 | — (en administración, `TABS` «Calendario de reservas» pinta la grilla del día con `renderGrid('#sgrid', true)`) |
| FR-024 | **No modelado.** Los festivos y los cierres del CRAI no existen como dato: solo el día de la semana excluye fechas. El único mecanismo actual es un bloqueo manual por recurso y fecha, repetible hasta 62 días | BR-002; S00 §7; Q-025 | `nuevoBloqueo` (paliativo) |
| FR-025 | Las vistas de usuario muestran el estado de la franja y nunca quién la ocupa; el detalle de la reserva solo se abre desde administración | BR-008 | `renderGrid` (`aria-label` sin persona), `detalleStaff` |
| FR-026 | Los filtros del catálogo (texto, ubicación y piso, grupo con conteo, tipo de espacio agrupado por piso, capacidad mínima y máxima, horario, características y «solo disponible») se construyen desde el catálogo vigente. En el flujo unificado estos controles fueron reemplazados por la consulta única (`001/FR-002`, `001/FR-005`); el conjunto sigue calculándose con `filtrados` en administración y en «Horario del día» | S01 §6 | `renderFiltros`, `renderGrupos`, `filtrados` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Accesibilidad WCAG 2.1 AA: el estado nunca se comunica solo con color (leyenda en texto y `aria-label` por celda); la grilla es recorrible con teclado | IMPLEMENTED. Auditoría automática PENDING |
| NFR-002 | En celular la grilla se desplaza dentro de su caja y la página no se desplaza en horizontal | VERIFIED (prototipo) para la vista unificada en `001/NFR-002` (t25, t28). Para la grilla de administración: No verificado |
| NFR-003 | Sin datos simulados: todo estado y todo conteo salen del catálogo y de `ocupacion` reales; los datos ficticios solo en la demo, rotulados «Demo» | IMPLEMENTED (PDR-003) |
| NFR-004 | Privacidad: ninguna vista pública revela quién ocupa un recurso (BR-008, Ley 1581) | IMPLEMENTED |
| NFR-005 | Rendimiento: la grilla se repinta completa en cada cambio de ocupación con 63 recursos y hasta 56 columnas de 15 min | IMPLEMENTED, **sin métrica definida** (PENDING; R-04) |
| NFR-006 | Toda regla de disponibilidad debe tener prevista su validación en el servidor: hoy el cliente escribe `ocupacion` directamente | PENDING (SEC-01, TD-006, R-01; spec 023) |
| NFR-007 | El catálogo exportable no contiene datos personales (11 colecciones en `datos/catalogo.json`) | IMPLEMENTED |
| NFR-008 | Una sola fuente de verdad de la disponibilidad: los módulos no reimplementan el cálculo, lo consumen (`stBase`, `rangeFree`, `estadoRango`) | IMPLEMENTED (ADR-005; `.claude/rules/architecture.md`) |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-001 | Franjas reales de 15 minutos; la grilla puede mostrarse en 15, 30 o 60 | FR-012, FR-014, FR-020 |
| BR-002 | Horario general configurable y horario propio por recurso; fuera de horario la franja es «No disponible». Festivos y cierres **no** modelados | FR-009, FR-013, FR-015, FR-024 |
| BR-003 | Prioridad de estados: bloqueado > mantenimiento > reservado > pendiente > no disponible > hora pasada > disponible | FR-013, FR-014, FR-018 |
| BR-005 | Un registro de ocupación por recurso y fecha, con mapa de franjas | FR-016 |
| BR-007 | Un recurso en mantenimiento o con estado distinto de `activo` no se puede reservar | FR-013, FR-006 |
| BR-008 | La vista pública muestra «ocupado», nunca quién reservó | FR-025, NFR-004 |
| BR-004 | Libre en **todo** el rango pedido. Citada: su spec responsable es `001/FR-011` | FR-017 |
| BR-006 | *Lease* corto y verificación al reservar. Citada: su spec responsable es la 003 | FR-016 |

## Dependencias con otros módulos

- **`001-unified-availability`** ([spec](../001-unified-availability/spec.md)): consume `stBase` y `rangeFree`, reutiliza `renderGrid` sustituyendo `filtrados` temporalmente (TD-004) y envuelve `ficha`. Fija el intervalo en 15 min.
- **`specs/003-reservation-booking`**: `validar`, `claim` y `release` escriben la ocupación que este motor lee.
- **`specs/004-approval-workflow`**: el estado `pendiente` de una franja proviene de una solicitud por aprobar.
- **`specs/005-checkin-attendance`**: la salida y las inasistencias liberan franjas con `release(..., desde)`.
- **`specs/006-computers-maintenance`**: los 40 computadores y su paso a mantenimiento son recursos de este catálogo.
- **`specs/007-administration-catalog`**: define **cómo se administra** el catálogo (altas, bajas, bloqueos y políticas). Esta spec define **qué es** el catálogo y cómo se comporta la disponibilidad.
- **`specs/008-reservation-analytics`**: calcula la capacidad habilitada con `ap`, `ci` y `dias`.

## Fuera de alcance

- La consulta unificada, sus dos representaciones de resultados y las alternativas sin resultados → spec 001.
- La creación de la reserva, sus validaciones (BR-010…BR-021) y el *lease* → spec 003.
- Las pantallas de administración que editan el catálogo, los bloqueos y las políticas → spec 007.
- Los computadores, sus códigos de barras y las solicitudes de mantenimiento → spec 006.
- El plano interactivo como tercera representación de disponibilidad (S01 §7, F-22) → spec 018.
- Las reservas recurrentes y el inventario de equipos (S01 §10, §15) → spec 019.

## Supuestos

- **A1.** «Grupo visible» es la colección `grupos` (Salas, Uso individual, Capacitaciones, Zonas de entretenimiento) y «tipo de espacio» es `categorias`: las 9 activas de PDR-004.
- **A2.** Los 9 tipos comparten el horario general: en `datos/catalogo.json` solo hay tres apariciones de `aperturaMin`, `cierreMin` y `dias`, todas en `cfg/general`. El horario propio por recurso está implementado pero sin uso.
- **A3.** Los registros inactivos (grupo `g-equipos`, 8 categorías, `POR-01`) se conservan desactivados por el borrado lógico y **no** se interpretan como alcance vigente.
- **A4.** Un bloqueo o un mantenimiento programado se modela como ocupación con estado propio, no como cambio de estado del recurso; el estado `mantenimiento` del recurso es una condición distinta y permanente (FR-013).

## Preguntas abiertas de esta spec

- **Q-025** · Calendario de festivos y cierres del CRAI (bloquea FR-024).
- **Q-027** · ¿Siguen requeridas las vistas de calendario por semana y mes? (bloquea FR-023).
- **PENDIENTE (sin Q asignada)** · El parámetro `cfg.intervaloMin` (hoy 30) no lo lee ningún módulo y el flujo unificado fija 15 min: ¿debe el usuario poder cambiar el intervalo de la grilla pública (15, 30 o 60) como pedía S01 §7, o se retira el parámetro?
- **PENDIENTE (sin Q asignada)** · ¿Algún tipo de espacio tiene horario o días de servicio distintos del general (por ejemplo zonas de entretenimiento o Digicampus)? El motor lo soporta y el catálogo no lo usa (A2).
- **PENDIENTE (sin Q asignada)** · Qué se hace con el grupo `g-equipos` y las 8 categorías inactivas de «Equipos y recursos tecnológicos» (S01 §5-C) y con `POR-01`: ¿se activan, se eliminan lógicamente o se mantienen ocultas?
