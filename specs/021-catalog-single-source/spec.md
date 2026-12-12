# Spec 021 · Única fuente de verdad de los catálogos de perfil

| Campo | Valor |
|---|---|
| Estado de la spec | **BLOCKED** por Q-020. Propuesta de trabajo de deuda (TD-001), no funcionalidad nueva |
| Implementación | **No.** Ningún FR de esta spec existe en el prototipo |
| Verificación | **No aplica** (no hay implementación). Los TC describen el comportamiento a verificar |
| Aprobación | ADR-009 propone la migración en estado **PROPOSED**. La lista institucional de programas la deciden el CRAI y Registro académico (Q-020, constitución art. 17) |
| Fuente | `references/source-documents/01-crai-reserva-plataforma.txt` (S01) §17 y §23 escenario 13; `08-perfiles-encuesta-general.txt` (S08) §2, §3, §4; `11-perfiles-mis-datos.txt` (S11); ADR-009; TD-001; PDR-019; constitución art. 10 y 11 |
| Código afectado | `references/original-prototype/prototipo-unificado/js/perfil-encuesta.js` (línea 8, `CAT`), `modulos.js` (líneas 3 a 17, 61, 102, 497, 521), `paquete-CRAI-Reserva-UAO/datos/catalogos-encuesta.json`, colección `programas` de `datos/catalogo.json` |
| Prioridad | Prioridad 4 de `CLAUDE.md`; **paso 2** de [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md#transición-incremental-propuesta) |

## Principio

**Cada catálogo de perfil vive en un solo lugar, lo administra el CRAI sin programar y ningún dato ya guardado se pierde ni se reescribe al migrarlo** (S01 §17; constitución art. 10 y art. 2).

## Problema

Los catálogos de perfil están escritos en el código y además duplicados. Estado verificado el 2026-12-07:

| Catálogo | Dónde vive hoy | Cantidad | Administrable |
|---|---|---|---|
| Programas académicos | `CAT.programas` en `perfil-encuesta.js`, copia de `datos/catalogos-encuesta.json` | 98 en 4 niveles (42 / 42 / 12 / 2) | No |
| Programas (colección `programas`) | Base de datos; pestaña «Usuarios y caracterización», sección «Programas y facultades» | 75 (36 Pregrado, 39 Posgrado), nombres en MAYÚSCULAS | Sí |
| Facultad / Instituto de Idiomas | `CAT.facultades` | 6 (incluye Bienestar Universitario) | No |
| Facultades | `FACS` en `modulos.js` | 4 | No |
| Dependencias | `CAT.dependencias` | 29 | No |

Esto contradice tres cosas a la vez: S01 §17 («No dejar categorías o recursos escritos directamente en el código», «administrable sin conocimientos de programación»), el **artículo 10** de la constitución (única fuente de verdad; los catálogos son datos administrables) y la promesa institucional de que el CRAI crezca sin programar. S01 §23 lo exige como escenario de prueba 13: «Se agrega una nueva categoría sin modificar código».

**Consecuencias verificadas en el código, no teóricas:**

1. **Dos listas de programas visibles al usuario.** El combobox `#pfProg` (encuesta general, «Mis datos», formulario de reserva) ofrece los 98 de `CAT.programas` con el texto de ayuda «Busca por cualquier palabra del nombre. 98 programas en 4 grupos.»; el campo `#xiP` del resto de las encuestas lo transforma `enhProg` en un `<select>` con los **75** de `act('programas')` agrupados en Pregrado y Posgrado, más la opción «Dependencia administrativa u otro programa» que **reabre el texto libre**.
2. **Tres caminos para resolver una facultad:** `facMatch` sobre `FACS` (4 opciones, usado por `facOpts`, `XUF` y `CRUD.programas`); `facCanon` sobre `CAT.facultades` (6 opciones, usado por `facDe`, `campoHTML`, `selFacultades` y el envoltorio de `xRange`); y el campo `facultad` de la colección `programas`, que lee `xFac`.
3. **El mismo valor se comporta distinto según el camino.** `facNorm` quita el prefijo `^facultad de\s+`, así que `facMatch('Instituto de Idiomas')` y `facMatch('Bienestar Universitario')` devuelven `''`: esas dos opciones existen en el perfil público (`#pfFac`, 6 opciones) pero **no** en los formularios de administración (`XUF` y `CRUD.programas` listan solo `FACS`). Un registro de Bienestar Universitario o del Instituto de Idiomas se puede crear desde el perfil y no se puede editar desde el panel.
4. **La relación programa → facultad no existe:** los **75** documentos de `programas` tienen `facultad: ""`, de modo que `xFac` nunca deduce nada (Q-004). A falta de ese dato, `previoMD` **adivina** la facultad a partir del nombre del programa por palabras clave (`facCanon(p.programa)`: `ingenier`, `administra`, `econom`…) y ese valor adivinado se puede guardar al enviar «Mis datos».
5. `CAT.programas` y la colección usan grafías distintas (`Administración Ambiental` frente a `ADMINISTRACION AMBIENTAL`), así que toda comparación exige normalizar con `xn`.

## Flujo

```mermaid
flowchart TB
  subgraph ASIS["AS-IS · tres fuentes"]
    J[datos/catalogos-encuesta.json] --> C1["CAT en perfil-encuesta.js<br/>98 programas · 6 facultades · 29 dependencias"]
    F1["FACS en modulos.js<br/>4 facultades"] --> AD["Administración:<br/>XUF · CRUD.programas"]
    DB1[("colección programas<br/>75 · facultad vacía")] --> AD
    DB1 --> EH["enhProg sobre #xiP<br/>75 + texto libre"]
    C1 --> PUB["#pfProg · #pfFac · #pfDep<br/>#prProg · #prFac · #prDep"]
    C1 --> FIL["Filtros: #xdPr · #xdF · #xdDep"]
  end
  subgraph TOBE["TO-BE · una fuente por catálogo"]
    DB2[("programas · facultades · dependencias<br/>colecciones administrables")] --> P2[Perfil y encuestas]
    DB2 --> A2[Administración del catálogo]
    DB2 --> F2["Filtros e informes<br/>+ grupo «Otros registros (histórico)»"]
    H[(Registros ya guardados:<br/>reservas · respuestas · casos · perfiles)] -. se leen, no se reescriben .-> F2
    J2[catalogos-encuesta.json] -->|carga inicial, una vez| DB2
  end
```

## Requisitos funcionales

Ninguno está implementado. Estado: **PROPOSED**, y los que dependen de la lista institucional, **BLOCKED** (Q-020).

| ID | Requisito | Fuente | Código afectado |
|---|---|---|---|
| FR-001 | Programas, facultades y dependencias viven en **colecciones administrables** y son la única fuente de verdad. El código no conserva copias: `CAT` sale de `perfil-encuesta.js` y `FACS`, de `modulos.js` | S01 §17; art. 10; ADR-009 | `CAT` (`perfil-encuesta.js` línea 8), `FACS` (`modulos.js` línea 3) |
| FR-002 | Para programas se **reutiliza la colección `programas`** que ya existe y ya es administrable; no se crea una segunda colección (art. 11). Facultades y dependencias se agregan como dos colecciones nuevas, con el mismo patrón de catálogo (`nombre`, `orden`, `activo`, `eliminado`); su identificador se fija en [plan.md](plan.md) | art. 11; Implementación (`CRUD.programas`) | colección `programas`, `CRUD`, `C()`, `act()` |
| FR-003 | Cada registro conserva su `id` estable (hoy `p-<slug>`) y el borrado lógico del resto del catálogo: desactivar y «eliminar» no borran nada físicamente | criterio 4 de equivalencia; spec [007](../007-administration-catalog/spec.md) FR-008 | `bindCrud`, `C`, `act` |
| FR-004 | El campo `nivel` de un programa admite los niveles de la lista vigente. Hoy `CRUD.programas` solo ofrece Pregrado y Posgrado, mientras el catálogo de perfil usa cuatro niveles (Pregrado y tecnologías, Especializaciones, Maestrías, Doctorados) y el combobox los muestra como encabezados de grupo | S08 §2; Implementación | `CRUD.programas`, `CAT.programas`, `nivelDe` |
| FR-005 | La lista vigente de facultades es la de **S08 §4**: 6 opciones, con Bienestar Universitario e Instituto de Idiomas. `FACS` (4) se retira y el panel ofrece las mismas 6 que el perfil público | S08 §4; business-rules «Catálogos de perfil» | `FACS`, `facOpts`, `XUF`, `CRUD.programas`, `CAT.facultades` |
| FR-006 | La lista vigente de dependencias es la de **S08 §3**: 29 opciones, administrables | S08 §3 | `CAT.dependencias` |
| FR-007 | Hay **un solo** camino para resolver la facultad de un registro, que lee el catálogo. Las canonizaciones por nombre (`facCanon`, `facMatch`) se conservan **solo** para interpretar valores históricos, nunca para producir el valor que se guarda | PDR-019; Implementación | `facCanon`, `facDe`, `facMatch`, `xFac` |
| FR-008 | La relación **programa → facultad** se modela como el campo `facultad` de cada programa, que referencia el catálogo de facultades. Mientras esté vacío, la facultad del estudiante **no se deduce ni se adivina**: no se guarda una facultad obtenida por palabras clave del nombre del programa. Si Registro académico entrega la relación al cargar el catálogo, **Q-004 queda resuelta de paso** | Q-004; PDR-019 | `xFac`, `previoMD`, `datosDin`, `misDatos` |
| FR-009 | El CRAI crea, edita, activa, desactiva y elimina lógicamente los tres catálogos desde Administración, y cada acción queda en la auditoría | S01 §17; spec [007](../007-administration-catalog/spec.md) FR-012, FR-021 | pestaña `xusuarios` («Usuarios y caracterización»), `formCRUD`, `audit` |
| FR-010 | Un programa, una facultad o una dependencia creados en el panel aparecen en los formularios de perfil y en los filtros **sin cambiar código** | S01 §23 escenario 13; S01 §17 | `onSnapshot`, `campoHTML`, `combo` |
| FR-011 | **Ningún dato histórico se pierde ni se reescribe.** Las reservas (`datos`), las respuestas (`perfil`), los casos, el `directorio` y `perfiles/{uid}` conservan el valor que guardaron, aunque ya no esté en el catálogo vigente | art. 2; criterio 1 de equivalencia; PDR-019 | `xUsuarios`, `xResp`, `xCasos`, `allItems` |
| FR-012 | Los valores que no estén en el catálogo vigente se siguen pudiendo filtrar: el grupo «Otros registros (histórico)» de programa y facultad y «Ya no se ofrecen (histórico)» de categoría y servicio se conservan con el mismo comportamiento (PDR-019) | PDR-019; spec [012](../012-experience-reports/spec.md) FR-008 | `selProgramas`, `selFacultades`, `cambiaSel` |
| FR-013 | El aviso del combobox «Dato anterior: «…». Elige la opción equivalente de la lista.» se conserva para los valores guardados que no estén en la lista vigente, y ese valor **no se da por válido** sin que la persona elija | spec [015](../015-unified-profile/spec.md) FR-013; Implementación | `datoAnterior`, `previoMD`, `.pf-ant` |
| FR-014 | Todas las pantallas que hoy pintan estas listas pasan a la misma fuente: perfil (`#pfProg`, `#pfFac`, `#pfDep`, `#pfVis`), reserva (`#prProg`, `#prFac`, `#prDep`), intro de las demás encuestas (`#xiP` con `enhProg`, `#xiF` con `facOpts`, `xDatalists`), filtros (`#xdPr`, `#xdF`, `#xdDep`), panel de perfiles (`#pfP`, `#pfF`, `#pfDp`) y administración (`XUF`, `CRUD.programas`). Desaparece la opción de texto libre «Dependencia administrativa u otro programa» de `enhProg` | art. 10; BR-012 | `perfil-encuesta.js`, `modulos.js` |
| FR-015 | Los indicadores y los informes dan **diferencia 0** antes y después de la migración sobre el mismo conjunto de datos, y los mensajes de validación de BR-012 no cambian | criterios 2 y 3 de equivalencia | `xInd`, `xRange`, `xPDF`, `validar` |
| FR-016 | `datos/catalogos-encuesta.json` deja de ser fuente en ejecución y queda como **semilla de carga inicial**, rotulada como tal, igual que `datos/catalogo.json` para el resto del catálogo | ADR-009; migration-strategy «Datos que requieren migración» | `catalogos-encuesta.json` |
| FR-017 | **Procedimiento de reconciliación** de las dos listas de programas, previo a la carga: comparar las 98 y las 75 normalizando con `xn` (las de la colección están en MAYÚSCULAS y algunas sin tildes); listar las que están en una y no en la otra; y clasificar como históricos, sin reescribirlos, los valores ya guardados que no queden en la lista final. **Cuál lista es la institucional no lo decide esta spec** (Q-020) | Q-020; S08 §2 nota («debe validarse con el catálogo institucional vigente») | `xn`, `PROGS`, colección `programas` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Al cerrar la spec, **TD-001 queda cerrado** en la parte de programas, facultades y dependencias: ningún catálogo de perfil queda en el código | PROPOSED |
| NFR-002 | Migración **sin pérdida de datos**: ninguna escritura sobre registros existentes de reservas, respuestas, casos, directorio ni perfiles. Se comparan conteos antes y después | PROPOSED. Requisito más crítico de la spec |
| NFR-003 | Se puede ejecutar **dentro del prototipo actual**, sin decidir el stack (ADR-006) y sin modificar la base: toda E/S por `claude.use()` (ADR-003) y extensión por envoltura (ADR-005) | PROPOSED; es lo que hace viable el paso 2 hoy |
| NFR-004 | Las colecciones nuevas se registran en [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) con sus reglas de acceso en el mismo cambio: lectura para cualquier visitante, escritura solo para el personal | PROPOSED (obligatorio por `.claude/rules/architecture.md`) |
| NFR-005 | La escritura de catálogos debe validarse en el servidor cuando exista: se anota en [../../docs/engineering/security.md](../../docs/engineering/security.md) (SEC-04) | PROPOSED |
| NFR-006 | Privacidad: los catálogos no contienen datos personales. La migración **no toca** `perfiles/{uid}` ni los datos personales de la versión publicada (Q-019, SEC-06) | PROPOSED |
| NFR-007 | Accesibilidad sin retroceso: el combobox con búsqueda y sus atributos ARIA se conservan (spec 015 NFR-001); criterio 5 de equivalencia | PROPOSED |
| NFR-008 | El orden de carga se respeta: los catálogos deben estar disponibles antes de pintar los formularios de perfil (hoy `enhProg` reintenta hasta 20 veces cada 400 ms esperando `act('programas')`). R-05 | PROPOSED |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-012 | Campo de perfil obligatorio según el tipo, elegido de una **lista cerrada**, con sus mensajes textuales | FR-014 (desaparece el texto libre de `enhProg`), FR-015 (mensajes sin cambio) |
| BR-059 | Un solo perfil sincronizado entre «Mis datos», encuestas y reserva | FR-014; el perfil consume el catálogo, no lo define (spec 015) |
| BR-008 | Las vistas públicas no muestran datos de otras personas | NFR-006; los catálogos son datos institucionales, no personales |
| sin BR asignada | «Cada catálogo de perfil tiene una sola fuente administrable y lo histórico se conserva.» Hoy esto vive como tabla «Catálogos de perfil» de `business-rules.md`, sin `BR`; la exigencia viene de S01 §17 y del art. 10 | FR-001, FR-011 |

Las reglas completas están en [../../docs/product/business-rules.md](../../docs/product/business-rules.md); aquí no se copian.

## Dependencias con otros módulos

- **Consumidor principal:** el perfil dinámico de [015-unified-profile](../015-unified-profile/spec.md) (`campoHTML`, `combo`, `misDatos`, `introPerfil`, `campoReserva`). Su NFR-007 declara explícitamente que no cumple el art. 10 y remite a esta spec.
- **Filtros e informes:** [012-experience-reports](../012-experience-reports/spec.md) (`selProgramas`, `selFacultades`, envoltorios de `xRange` y `xPDF`). PDR-019 es el mecanismo de conservación de lo histórico que esta spec debe preservar.
- **Administración:** [007-administration-catalog](../007-administration-catalog/spec.md) aporta el patrón (`CRUD`, `formCRUD`, `crudTable`, `bindCrud`, `audit`) y ya señala que las facultades «siguen en el código (`FACS`): TD-001».
- **Encuestas:** [009-survey-engine](../009-survey-engine/spec.md) para `xEncIntro`, que es la pantalla con la lista de 75 y el texto libre.
- **Orden de carga** declarado en `index.html`: `modulos.js` antes de `perfil-encuesta.js` (R-05).

## Fuera de alcance

Se citan, no se duplican:

- El perfil dinámico, su sincronización y sus mensajes → [015-unified-profile](../015-unified-profile/spec.md) (BR-012, BR-059). Esta spec cambia **de dónde salen las listas**, no cómo se pide el dato.
- Los filtros de informes, indicadores y PDF → [012-experience-reports](../012-experience-reports/spec.md) (PDR-019).
- La administración del catálogo de espacios (ubicaciones, grupos, categorías, características, recursos), que **ya es administrable** y no tiene este problema → [007-administration-catalog](../007-administration-catalog/spec.md).
- El mapa tipo de usuario → campo (`camposPorTipo`), también escrito en el código: pregunta abierta de la spec 015.
- La elección de stack y la base institucional → **ADR-006** y [020-institutional-integrations](../020-institutional-integrations/spec.md). Esta migración **no espera** esa decisión: es el paso 2 de la transición y se hace sobre el prototipo (NFR-003).
- Qué se hace con los datos personales de la versión publicada → Q-019, SEC-06.
- Los servicios y sus migraciones escritas en el código (`SERV_UPS`), que son la otra mitad de TD-001 → [009-survey-engine](../009-survey-engine/spec.md).

## Supuestos

- **A1.** Las 6 facultades de S08 §4 y las 29 dependencias de S08 §3 se dan por vigentes: la usuaria pidió validar con el catálogo institucional **la clasificación de los programas**, no estas dos listas (S08 §2, nota).
- **A2.** El patrón de catálogo del prototipo (`nombre`, `activo`, `eliminado`, borrado lógico, `onSnapshot`) se reutiliza tal cual; esta spec no propone un modelo nuevo.
- **A3.** La carga inicial se hace una sola vez y queda registrada en la auditoría; es reversible porque nada se borra.
- **A4.** «Facultad de Administración», «Facultad de Arquitectura, Urbanismo y Diseño», «Facultad de Comunicación Social, Humanidades y Artes», «Facultad de Ingeniería y Ciencias Básicas» e «Instituto de Idiomas» aparecen **también** como dependencias en S08 §3. Son dos catálogos distintos para dos preguntas distintas; no se unifican.

## Preguntas abiertas de esta spec

- **Q-020 (bloquea la spec):** ¿cuál es la lista institucional de programas, los 98 de la usuaria o los 75 de la colección? Sin esa decisión no se puede cargar el catálogo (FR-017). Responsables: CRAI y Registro académico.
- **Q-004:** la relación programa → facultad no existe (los 75 registros tienen `facultad: ""`). Si llega con la lista final, se resuelve dentro de esta migración (FR-008).
- **Q-019 / SEC-06:** datos personales reales en la base de la versión publicada; condiciona cuándo se ejecuta la carga.
- **PENDIENTE (sin Q asignada):** `selFacultades` nunca llega a listar valores históricos de facultad. `facCanon` devuelve el valor crudo cuando ninguna palabra clave coincide, así que el `if(c)continue` descarta todos los candidatos y el grupo «Otros registros (histórico)» de `#xdF` queda inalcanzable. ¿Se corrige como parte de esta migración o como defecto de la spec 012?
- **PENDIENTE (sin Q asignada):** `previoMD` adivina la facultad a partir del nombre del programa por palabras clave y ese valor se puede guardar. ¿Se retira la adivinanza, se conserva solo como sugerencia visible, o se espera la relación de Q-004?
- **PENDIENTE (sin Q asignada):** ¿los cuatro niveles de S08 §2 reemplazan el par Pregrado / Posgrado de `CRUD.programas`, o deben coexistir ambos campos (nivel administrativo y grupo visible)?
