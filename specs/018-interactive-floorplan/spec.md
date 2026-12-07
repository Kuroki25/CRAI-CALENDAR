# Spec 018 · Plano interactivo por piso

| Campo | Valor |
|---|---|
| Estado de la spec | **BLOCKED**. Describe lo pedido en la fuente y lo analizado en la fase 1; no autoriza implementar |
| Implementación | **No**. F-22 está «Fase 1 analizada, no implementada» ([project-status.md](../../docs/product/project-status.md)) |
| Verificación | **No aplica**: no hay código que verificar |
| Aprobación | PDR-025 **PROPOSED**, bloqueada por los planos reales (Q-002). Art. 17: la aprueba una persona del CRAI |
| Fuente | `references/source-documents/03-plano-interactivo.txt` (S03, completa); `paquete-CRAI-Reserva-UAO/documentacion.html` §10; PDR-025 |
| Código | **No existe.** La integración se haría sobre `stBase`/`rangeFree` (`base.js`) y `estadoRango` (`unificado.js`) |
| Bloqueo | **Q-002** (planos arquitectónicos reales de los pisos 1, 2 y 3) y **Q-006** (numeración real de salas, cubículos y zonas) |

## Principio

El plano es una **tercera representación de la misma disponibilidad**, no un sistema aparte: muestra sobre el plano real de cada piso el estado que ya calculan «Espacios disponibles» y «Horario del día», y lleva al **mismo** proceso de reserva (PDR-021, PDR-002).

## Problema

- Quien no conoce el edificio no sabe **dónde queda** físicamente el espacio que reserva. La consulta unificada (spec [001](../001-unified-availability/spec.md)) resuelve el «cuándo» con dos representaciones (FR-013 de esa spec), pero ninguna responde el «dónde».
- S03 pide un plano interactivo por piso, administrable y conectado con las reservas, no una imagen estática (S03 §1).
- **No existen los planos arquitectónicos reales** de los pisos 1, 2 y 3 (Q-002) ni la numeración real de los espacios (Q-006). La restricción institucional es tajante: «No usar planos genéricos ni inventar la ubicación de los espacios» ([business-context.md](../../docs/product/business-context.md)), repetida en S03 §15 y exigida por el Art. 16 de la [constitución](../constitution.md).
- Un plano genérico o aproximado **no es una alternativa aceptable**: induciría a error a quien busca un espacio físico en un edificio de 3 pisos y 63 recursos. Por eso la spec está BLOCKED y no se propone ningún camino que esquive la falta de planos.

## Flujo

### Propuesto (S03 §6), no implementado

```mermaid
flowchart LR
  Q((Consulta única S.u<br/>fecha · horario · personas)) --> V{Vista}
  V --> L["«Espacios disponibles» (existe)"]
  V --> H["«Horario del día» (existe)"]
  V --> P["«Plano» por piso (propuesta BLOCKED)"]
  P --> F[Figura del espacio<br/>estado de estadoRango]
  F --> D[Panel lateral: ficha del recurso<br/>+ «Seleccionar este espacio»]
  D --> S["Barra «Tu selección» (existe)"]
  S --> R["Recomendaciones obligatorias BR-021 (existe)"]
  R --> FM["Formulario de reserva, Paso 4 de 4 (existe)"]
```

### Ciclo del plano en administración (S03 §7, documentacion.html §10)

```mermaid
stateDiagram-v2
  [*] --> sin_plano: piso sin plano real (hoy, Q-002)
  sin_plano --> borrador: cargar el plano real del CRAI y dibujar figuras
  borrador --> borrador: mover, redimensionar, rotar, vincular recursoId
  borrador --> publicado: previsualizar y publicar
  publicado --> borrador: editar una versión nueva
  publicado --> [*]: desactivar el piso
```

## Requisitos funcionales

Todos con estado **PROPOSED**: describen lo especificado en la fuente. Ninguno está implementado; la columna «Código» indica la pieza existente que se reutilizaría.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Selector de piso con un plano **independiente** por piso, dentro de la misma consulta (misma fecha, horario y personas) | S03 §2, §9 | `S.u` (spec 001) |
| FR-002 | Los pisos son datos administrables: crear, editar nombre y descripción, asignar número, activar o desactivar. Hoy los pisos ya existen como la colección `ubicaciones` (3 registros: `u-p1`, `u-p2`, `u-p3`): el plano **no crea un catálogo paralelo de pisos** | S03 §2, §7A; Art. 10, Art. 11 | `ubicaciones` ([data-model.md](../../docs/architecture/data-model.md)) |
| FR-003 | Cada espacio se representa con una figura (rectángulo, cuadrado o polígono), diferenciada por categoría con color e iconografía, y con su nombre o código visible | S03 §3 | — |
| FR-004 | Acercar y alejar (zoom) y desplazarse (pan) sobre el plano, manteniendo proporciones y ubicación, en computador, tableta y celular | S03 §3 | — |
| FR-005 | Al seleccionar una figura se abre un panel lateral con nombre, código, piso, categoría, fotografía, descripción, capacidad, equipamiento, horarios, normas de uso, duración máxima, disponibilidad del horario consultado y acción para reservar. Todos esos campos ya existen en `recursos`: se reutiliza la ficha, no se crea otra | S03 §4 | `ficha` (`base.js`), envoltorio de `ficha` (`unificado.js`) |
| FR-006 | El estado de cada figura depende de la **fecha y la franja consultadas** y se obtiene de la misma fuente de verdad que la lista y la grilla. No se implementa un segundo cálculo de disponibilidad | S03 §5; BR-003, BR-004; PDR-021 | `stBase`, `rangeFree`, `estadoRango` |
| FR-007 | Leyenda visible de estados. El estado se comunica **también con texto o ícono**, no solo con color | S03 §5; Art. 5 | — |
| FR-008 | Los estados se actualizan cuando se crea, modifica o cancela una reserva, con la misma sincronización que ya refresca los resultados | S03 §5 | `uRefresh` |
| FR-009 | El plano se integra como una vista más de la consulta unificada: no agrega otro buscador, otro formulario ni otro proceso de reserva | S03 §6, §12; PDR-002, PDR-021 | `shellBuscar` |
| FR-010 | Desde el panel del espacio se pasa a la selección existente («Tu selección»), luego a las recomendaciones obligatorias y luego al formulario con el espacio y el horario precargados. **No se vuelve a pedir el espacio** | S03 §6; BR-021 | `selBar`, `abrirRec`, `formReserva`, `openDrawer` |
| FR-011 | La protección contra reservas simultáneas del mismo espacio es la existente (*lease* y verificación de franjas), no una validación nueva | S03 §6; BR-006 | `withLease`, `claim` |
| FR-012 | Filtros por piso, tipo de espacio, capacidad, equipamiento, disponibilidad y nombre o código; al filtrar se destacan en el plano los espacios que cumplen. Los filtros de piso, tipo, características y personas ya existen en la consulta; nombre o código y equipamiento no | S03 §10 | `S.u.pisos`, `S.u.carac`, `S.u.cat`, `S.u.pers` |
| FR-013 | Resumen inferior con total de espacios, disponibles, ocupados y fuera de servicio, tomado de los indicadores que ya calcula la consulta | S03 §9 | `evaluar` |
| FR-014 | Editor de administración sin programar: dibujar rectángulos, cuadrados y polígonos; cambiar dimensiones, ubicación y orientación; ajustar colores; asignar nombre y código; eliminar; guardar; previsualizar antes de publicar | S03 §7B; documentacion.html §10 | — |
| FR-015 | Cada figura se **vincula obligatoriamente a un `recursoId` existente** del catálogo. Dibujar una figura no crea un recurso nuevo ni duplicado; el administrador elige uno existente | S03 §7C; Art. 11 | `recursos` |
| FR-016 | Carga del plano de fondo en PNG, JPG, SVG o PDF como referencia visual. El archivo original **no se modifica**: las figuras se ubican encima | S03 §7A, §7D | `claude.use('assets')` (ADR-003) |
| FR-017 | Las coordenadas y dimensiones de cada figura se guardan **normalizadas o porcentuales**, independientes de la resolución, con versión en borrador y versión publicada por piso | S03 §8; documentacion.html §10 | — |
| FR-018 | Se diferencian los espacios reservables de las zonas de libre acceso, circulación y servicios: estas se dibujan para orientar, pero **no son seleccionables** para reservar | S03 §2, §15; documentacion.html §10 (`zonas`) | — |
| FR-019 | Dos niveles de acceso: el usuario consulta planos, disponibilidad y reserva; el administrador CRAI crea pisos, diseña planos, vincula recursos y publica. Los usuarios no modifican planos ni información administrativa | S03 §13; business-context | `rol()` (ver [security.md](../../docs/engineering/security.md)) |
| FR-020 | **Solo planos reales.** Un piso no se publica sin el plano arquitectónico real del CRAI y sin la ubicación verificada de sus espacios. No se admiten planos genéricos, aproximados ni ubicaciones inferidas | S03 §15; business-context; Art. 16 | — |
| FR-021 | La estructura de datos queda preparada para la analítica por piso (ocupación, espacios más y menos reservados) **reutilizando las reservas existentes**; no se crea un almacén de datos nuevo | S03 §11 | F-09, spec [008](../008-reservation-analytics/spec.md) |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | **El plano no puede ser la única forma de encontrar y reservar un espacio.** «Espacios disponibles» (lista) sigue siendo la alternativa completa, siempre accesible; las figuras se operan con teclado y foco visible; el estado no se comunica solo con color (Art. 5; S03 §3) | PROPOSED |
| NFR-002 | Celular de 390 px: sin desplazamiento horizontal de la página (el zoom y el pan ocurren dentro del contenedor del plano); áreas táctiles de al menos 44 px | PROPOSED |
| NFR-003 | Se respeta `prefers-reduced-motion` en el zoom, el pan y las transiciones de estado | PROPOSED |
| NFR-004 | Privacidad: la figura indica «ocupado», nunca quién reservó (BR-008, Ley 1581) | PROPOSED |
| NFR-005 | Identidad: solo el plano real del CRAI, las ilustraciones y las fotografías originales. Sin planos genéricos ni imágenes de banco (Art. 3; [brand-identity.md](../../docs/design/brand-identity.md)) | PROPOSED |
| NFR-006 | No alterar el módulo de reservas actual: módulo nuevo que extiende por envoltura, sin modificar `base.js` (ADR-005; S03 §15) | PROPOSED |
| NFR-007 | Toda biblioteca gráfica (S03 §12 sugiere SVG, Konva.js, Fabric.js o D3.js) requiere un ADR con versión exacta, sin CDN sin SRI (SEC-05). El stack de producción sigue sin decidir (ADR-006) | PENDING (requiere ADR) |
| NFR-008 | Rendimiento: repintar el estado de las figuras de un piso (hasta 40 en el piso 2) al cambiar la consulta sin bloquear la interfaz. Métrica sin definir | PENDING |
| NFR-009 | La escritura de pisos, planos y figuras es administrativa y debe tener prevista su validación en el servidor (Art. 6; SEC-01, SEC-04 muestran que hoy el control es solo de cliente) | PROPOSED |
| NFR-010 | Datos de demostración solo en la demo, rotulados; nunca mezclados con la plataforma (S03 §15) | PROPOSED |

## Reglas de negocio aplicadas

Ninguna regla nueva. El plano **consume** las existentes.

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-001 | Franjas reales de 15 minutos | El estado de la figura se deriva de las franjas, no de un cálculo propio (FR-006) |
| BR-002 | Horario de servicio general y por recurso | Fuera de horario la figura no aparece disponible (FR-006) |
| BR-003 | Prioridad de estados de franja | Color y texto de la figura (FR-006, FR-007) |
| BR-004 | Disponible solo si está libre **todo** el rango pedido | `estadoRango` para el horario consultado (FR-006) |
| BR-005 | Ocupación en `ocupacion/{recursoId}__{fecha}` | Única fuente del estado del plano (FR-006, FR-008) |
| BR-006 | *Lease* y verificación de franjas al reservar | Reserva iniciada desde el plano (FR-011) |
| BR-007 | Recurso en mantenimiento o no activo no se reserva | Figura «Fuera de servicio», no seleccionable (FR-006, FR-013) |
| BR-008 | La vista pública no muestra quién reservó | Panel del espacio y figuras (NFR-004) |
| BR-015, BR-016 | Duración y capacidad dentro de los límites del recurso | Al pasar del plano a la selección y al formulario (FR-010) |
| BR-021 | Recomendaciones de uso obligatorias antes de confirmar | Reserva iniciada desde el plano (FR-010) |

## Dependencias con otros módulos

- Spec [001](../001-unified-availability/spec.md): la consulta `S.u`, los indicadores, la barra «Tu selección», las recomendaciones y el paso al formulario. El plano sería su tercera vista.
- `base.js`: `stBase`, `rangeFree`, `ficha`, `openDrawer`, `withLease`, `claim`.
- Administración del catálogo (F-08, spec [007](../007-administration-catalog/spec.md)): `ubicaciones`, `categorias` y `recursos` son el origen de los pisos y de los espacios vinculables.
- Activos: `claude.use('assets')` para el plano de fondo (ADR-003).
- Analítica de reservas (F-09, spec [008](../008-reservation-analytics/spec.md)) para FR-021.

## Fuera de alcance

- Cualquier implementación mientras Q-002 y Q-006 sigan abiertas (FR-020).
- Sótano y «Otros niveles»: PDR-004 los eliminó del catálogo real; el plano no los reintroduce por su cuenta.
- Orientación paso a paso dentro del edificio (*wayfinding*), rutas y accesibilidad física del recorrido: S03 no lo pide.
- Editar o rehacer el plano arquitectónico original (FR-016).
- Reservar zonas de libre acceso (FR-018).
- Los tableros de analítica nuevos de S03 §11: solo se prepara la estructura (FR-021).
- Reemplazar o retirar «Espacios disponibles» y «Horario del día» (NFR-001).

## Supuestos

- **A1.** Los pisos del plano son las tres `ubicaciones` del catálogo real (`u-p1`, `u-p2`, `u-p3`) mientras PDR-004 siga vigente. Reversible: si el CRAI amplía el edificio, se agregan `ubicaciones`, no una colección paralela.
- **A2.** Las coordenadas normalizadas son relativas al ancho y al alto del plano de fondo del piso, tal como describe la fase 1 (documentacion.html §10).
- **A3.** El estado de una figura es exactamente el de `estadoRango` para el rango consultado. La leyenda de seis colores de S03 §5 (verde, rojo, amarillo, gris, azul, naranja) **no coincide** con el código de colores de la grilla (naranja «reservado», rojo «bloqueado»); la unificación está registrada en [brand-identity.md](../../docs/design/brand-identity.md) y debe decidirse antes de implementar.
- **A4.** No se agregan campos a `recursos`: el panel del espacio usa los que ya existen (`descripcion`, `equipamiento`, `reglas`, `capacidad`, `duracionMaxMin`, `fotoAssetId`).

## Preguntas abiertas de esta spec

| Pregunta | Efecto |
|---|---|
| **Q-002** · Planos arquitectónicos reales de los pisos 1, 2 y 3 | **Bloquea toda la spec** (FR-003, FR-004, FR-016, FR-017, FR-020). Sin ellos no hay implementación posible |
| **Q-006** · Numeración real de salas, cubículos y zonas; los nombres actuales son provisionales | Un plano rotulado con números provisionales llevaría a la persona al espacio equivocado (FR-003, FR-005) |
| **Q-003** · Rojo de acción definitivo | Afecta la leyenda y el botón de reserva del panel (FR-007) |
| PENDIENTE (sin Q asignada) · Unificar el código de colores del plano (S03 §5) con el de la grilla | A3, FR-007 |
| PENDIENTE (sin Q asignada) · ¿Las zonas de libre acceso se modelan como la colección `zonas` de la fase 1 o como recursos no reservables del catálogo? | FR-018, riesgo de duplicar catálogos (TD-001) |
| PENDIENTE (sin Q asignada) · ¿Los pisos del plano reutilizan `ubicaciones` o se crea la colección `pisos` de la fase 1? | FR-002, A1, TD-001 |
| PENDIENTE (sin Q asignada) · Biblioteca gráfica del plano y del editor | NFR-007, dependiente de ADR-006 |
