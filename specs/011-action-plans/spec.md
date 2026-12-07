# Spec 011 · Planes de acción: hallazgos y acciones de mejora

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo (F-13 de [../../docs/product/project-status.md](../../docs/product/project-status.md)) |
| Verificación | **No verificada.** F-13 figura como «Reportada»: la documentación del 2026-12-03 dice que se probó y los scripts no se conservaron. Ningún script de `references/verification-evidence/` (t1…t28) entra en la pestaña `xplanes` ni ejecuta `xHallazgoForm` o `xAccionForm` |
| Aprobación | F-13 marcada «Aprobada: Sí» en `project-status.md`, sin PDR propio. Aplica PDR-003 (cifras reales, nada simulado) |
| Fuente | `references/source-documents/02-estadisticas-experiencia-usuario.txt` (S02) **§12 Planes de acción y mejoramiento**; §13 para el informe 9 |
| Código | `references/original-prototype/prototipo-unificado/js/modulos.js`: `XPEST`, `xHallazgoForm`, `xAccionForm`, `xbPlanes`, `TABS.push([…'xplanes'…])`, `XLEAD.xplanes`, `xTools` (`#xpNew`), `xBody`. De `base.js`: `openForm`, `readFields`, `fieldHTML`, `tbl`, `audit`, `C`, `get`, `renderAdminBody` |
| Datos | Colección `planes/{id}` ([../../docs/architecture/data-model.md](../../docs/architecture/data-model.md)); tablas preparadas `hallazgos` y `acciones_mejora` en `crai_experiencia_schema.sql`, **no ejecutadas** |

## Principio

Lo que muestran los indicadores y dicen los usuarios se convierte en un **hallazgo** con una o varias **acciones de mejora**, cada una con responsable, meta, fechas, estado y evidencia; y la decisión de que algo *es* un hallazgo la toma siempre una persona del CRAI (S02 §12).

## Problema

S02 §12 pide «un módulo que conecte los resultados de las encuestas con acciones de mejora». Antes de F-13 los indicadores, las respuestas abiertas y los casos se podían leer, pero no quedaba registrado qué se decidió hacer con ellos, quién responde ni si se cumplió. No hubo un AS-IS distinto: la funcionalidad no existía.

**Lo que el prototipo deliberadamente no hace** (y no debe inventarse):
- No hay **metas institucionales** de CSAT, NPS, CES ni de ningún otro indicador (Q-012). Por lo tanto **ningún indicador dispara un hallazgo automáticamente**.
- No hay plazos institucionales de cumplimiento ni semáforos ni periodicidad de revisión.
- No hay un proceso formal de aprobación, revisión o cierre de un plan: cualquier rol con acceso a la pestaña crea, edita y cambia de estado sin paso intermedio.
- El seguimiento **no tiene recordatorios ni alertas de vencimiento**: la única señal es la marca «Vencida» cuando se abre la pestaña (FR-007).

## Flujo

```mermaid
flowchart LR
  I[Dashboard de experiencia<br/>e Indicadores · spec 009] --> SG
  K[Respuestas abiertas<br/>clasificadas · spec 009] --> SG
  CA[Casos con radicado · spec 010<br/>vía descripciones clasificadas] --> SG
  SG[«Hallazgos sugeridos por los datos»<br/>CSAT &lt; 70 % · 3+ comentarios de mejora]
  SG -->|precarga, no crea| H
  D[Decisión de una persona del CRAI<br/>«Nuevo hallazgo»] --> H
  H[Hallazgo: indicador, servicio,<br/>hallazgo, oportunidad de mejora] --> A
  A[1..n acciones de mejora:<br/>responsable, meta, fechas, estado, evidencias] --> S[Seguimiento:<br/>cumplimiento, avance, «Vencida»]
  S --> R[Informe 9 de planes de acción<br/>e informe ejecutivo · spec 012]
```

Estados de la acción (`XPEST`, idénticos a S02 §12 y a [../../docs/architecture/domain-model.md](../../docs/architecture/domain-model.md)):

```mermaid
stateDiagram-v2
  [*] --> pendiente: valor por defecto del formulario
  pendiente --> ejecucion
  ejecucion --> finalizado
  finalizado --> seguimiento
  seguimiento --> ejecucion
  note right of pendiente
    Las transiciones son libres: el estado es
    un campo editable, no una máquina validada.
  end note
```

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | La pestaña «Planes de acción» (`xplanes`) vive en el grupo «Experiencia del usuario» de Administración y la ven **superadmin, admin, analista y responsable**. Es la única pestaña de ese grupo abierta a la vez al analista y al responsable | Implementación; [../../docs/architecture/current-architecture.md](../../docs/architecture/current-architecture.md) | `TABS.push`, `renderSideNav`, `xBody` |
| FR-002 | Un **hallazgo** se registra con «Indicador relacionado» (obligatorio, elegido entre los indicadores de la ficha técnica), «Servicio» (opcional, del catálogo de servicios evaluables), «Hallazgo» (obligatorio) y «Oportunidad de mejora» (obligatorio). Al guardar queda `creado` y `por` | S02 §12 | `xHallazgoForm`, `XDEF`, `C('servicios')` |
| FR-003 | Un hallazgo admite **varias acciones de mejora**, guardadas como mapa `acciones:{id:…}` dentro del mismo documento. Cada acción pide «Acción propuesta», «Responsable», «Estado», «Fecha de inicio», «Fecha límite» y «Meta» (obligatorios) y «Evidencias», «Archivo de evidencia» y «Resultado» (opcionales) | S02 §12 | `xAccionForm` |
| FR-004 | Los estados de la acción son exactamente cuatro: Pendiente, En ejecución, Finalizado y En seguimiento. El valor inicial es Pendiente. No hay transiciones validadas ni estados derivados | S02 §12 | `XPEST` |
| FR-005 | Al guardar una acción se valida que la fecha límite no sea anterior al inicio, con el mensaje «La fecha límite es anterior al inicio.» Es la única regla de negocio del módulo (sin BR asignada) | Implementación | `xAccionForm` |
| FR-006 | La pestaña resume el cumplimiento con cinco indicadores calculados sobre los datos registrados: «Hallazgos», «Acciones», «Cumplimiento» (acciones finalizadas ÷ acciones × 100), «En ejecución» y «Vencidas»; y cada hallazgo muestra su «Avance» en porcentaje de acciones finalizadas | S02 §12 («reportes de cumplimiento y avance») | `xbPlanes` |
| FR-007 | Una acción se marca «Vencida» cuando su estado no es Finalizado y su fecha límite es anterior a hoy. La marca aparece junto a la fecha y en el indicador «Vencidas». **No existen recordatorios, correos ni alertas de vencimiento**: la señal solo se ve al abrir la pestaña (PENDIENTE, sin Q asignada) | Implementación | `xbPlanes` |
| FR-008 | El panel «Hallazgos sugeridos por los datos» propone hallazgos con los últimos 12 meses: servicios con satisfacción inferior a 70 % y 3 o más respuestas, y temas con 3 o más comentarios clasificados «Oportunidad de mejora». Cada sugerencia trae un texto de hallazgo redactado con las cifras reales y un botón «Registrar hallazgo» que **precarga** el formulario. Se descartan las sugerencias cuyo texto ya existe como hallazgo | Implementación; S02 §12 | `xbPlanes` (`sug`), `xGrupo`, `xComentarios` |
| FR-009 | **Ningún hallazgo se crea solo.** Las sugerencias de FR-008 no escriben nada hasta que una persona guarda el formulario. Los umbrales 70 %, n ≥ 3 y 3 comentarios son criterios de *sugerencia* del prototipo, no metas institucionales: la definición de qué es un hallazgo es una decisión del CRAI (Q-012) | Implementación; Q-012 | `xbPlanes` (`data-sg` → `xHallazgoForm(null, sug[i])`) |
| FR-010 | Las evidencias se registran como texto libre y, además, como archivos adjuntos acumulativos (`archivos:[{id,t}]`), enlazados como «Evidencia 1», «Evidencia 2»… Subir un archivo exige acceso de escritura; si no, el formulario responde «Tu acceso no permite subir archivos.» | S02 §12 («Evidencias») | `xAccionForm`, `openForm`, `S.assets.upload` |
| FR-011 | Cada alta o cambio queda en la auditoría diaria con las acciones «Registró hallazgo», «Editó hallazgo», «Creó acción de mejora» o «Actualizó acción de mejora» y los primeros 80 caracteres del texto | Implementación | `audit` (`base.js`), `auditoria/{fecha}` |
| FR-012 | La vista se repinta con la suscripción a la colección `planes`: lo que escribe un rol lo ven los demás sin recargar | Implementación; ADR-003 | `xInit` (`onSnapshot` de `planes`), `schedule` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | `planes` se lee y se escribe solo con acceso `admin` (editores). La pestaña no existe para el rol `usuario` ni en vistas públicas | IMPLEMENTED (reglas de la publicación, [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md)); sin validación de servidor propia |
| NFR-002 | Todo dato interpolado en la pestaña se escapa con `esc()` | IMPLEMENTED |
| NFR-003 | Privacidad: la pestaña no muestra datos personales de usuarios. «Responsable» es texto libre y puede contener el nombre de una persona del CRAI; el campo `por` del hallazgo guarda un `uid` y no se muestra | IMPLEMENTED con reserva (ver A3) |
| NFR-004 | Las cifras de cumplimiento, avance y sugerencias salen de los datos registrados, nunca de valores simulados (PDR-003) | IMPLEMENTED |
| NFR-005 | El estado se comunica con texto (`XPEST`) y «Vencida» se escribe en palabras, no solo con color | IMPLEMENTED. Auditoría de accesibilidad PENDING |
| NFR-006 | Validación prevista en servidor: `acciones_mejora` tiene `CHECK (limite >= inicio)` y `CHECK (estado IN (…))`. El resto de las validaciones solo existe en el cliente | PENDING (esquema no ejecutado) |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-056 | Define CSAT positivo (4 y 5, configurable), NPS y CES. El umbral de sugerencia de FR-008 se calcula sobre ese CSAT | `xGrupo` → `xInd`, consumido por `xbPlanes` |
| BR-057 | La clasificación de respuestas abiertas es por palabras clave y la revisa el personal. Las sugerencias de FR-008 heredan ese carácter de propuesta | `xComentarios` → `xbPlanes` |
| — | **Sin BR asignada:** fecha límite ≥ fecha de inicio (FR-005); criterios de sugerencia de hallazgos (FR-008); cálculo de «Cumplimiento» y «Avance» (FR-006); marca «Vencida» (FR-007) | `xAccionForm`, `xbPlanes` |

## Diferencias entre el esquema SQL preparado y lo implementado

| Punto | `crai_experiencia_schema.sql` | Prototipo |
|---|---|---|
| Relación | Dos tablas, `hallazgos` y `acciones_mejora` con `hallazgo_id` | Un solo documento `planes/{id}` con `acciones` como mapa embebido |
| Autoría | `hallazgos` no tiene columna de autor | El documento guarda `por: S.uid` |
| Marca de tiempo de la acción | `acciones_mejora` no tiene columna de actualización | Cada acción guarda `actualizado` |
| Borrado | Sin columna de borrado lógico | `C('planes')` filtra por `eliminado`, pero **ninguna vista permite borrar** un hallazgo ni una acción |
| Vencimiento | `alertas_vencimiento` existe **solo para casos** (`REFERENCES casos(radicado)`) y la alimenta `generar_alertas_vencimiento()` sobre `casos` | Las acciones de mejora no tienen alertas ni en el cliente ni en el SQL |
| Coincidencias | `estado` con `CHECK (… 'pendiente','ejecucion','finalizado','seguimiento')`, `CHECK (limite >= inicio)`, `evidencias`, `archivos jsonb`, `resultado` | Idénticos a `XPEST`, FR-005 y FR-010 |

## Dependencias con otros módulos

- **Indicadores y encuestas (spec [009](../009-survey-engine/spec.md)):** `XDEF` provee la lista de «Indicador relacionado»; `xGrupo`, `xInd` y `xComentarios` alimentan las sugerencias. Esta spec no define ni calcula CSAT, NPS, CES ni la clasificación por tema.
- **Casos con radicado (spec `010-cases-pqrsf`):** las descripciones de los casos entran en `xComentarios` y por esa vía pueden generar una sugerencia de hallazgo. Esta spec no cubre el caso, su radicado ni su escalamiento.
- **Informes (spec `012-experience-reports`):** el «Informe 9. Informe de planes de acción» y la sección «Plan de acción» del informe ejecutivo leen `planes`. Las columnas, los formatos y los filtros son de esa spec.
- **Base (`base.js`):** `openForm`, `audit`, `tbl`, `renderAdminBody` y la navegación por `TABS`. El módulo no modifica la base (ADR-005).
- **Catálogo de servicios:** `C('servicios')` y `xServNom`; sin servicio se muestra «Sin servicio».

## Fuera de alcance

- Indicadores CSAT, NPS y CES y clasificación de respuestas abiertas → spec [009](../009-survey-engine/spec.md).
- Casos, radicado y escalamiento → spec `010-cases-pqrsf`.
- Informes y exportaciones (PDF, Excel, CSV) → spec `012-experience-reports`.
- Dashboard de reservas y exportación de reservas → spec [008](../008-reservation-analytics/spec.md).
- Metas institucionales, semáforos, periodicidad de revisión, flujo de aprobación de un plan y notificaciones de vencimiento: no existen y esta spec no los propone.

## Supuestos

- **A1.** «Cumplimiento» y «Avance» se entienden como porcentaje de acciones en estado Finalizado, sin ponderar por meta ni por impacto. Es lo que hace el código y es reversible.
- **A2.** El estado En seguimiento se interpreta como posterior a Finalizado (acción cerrada que se vigila). El código no impone ese orden.
- **A3.** Como «Responsable» es texto libre, se asume que el CRAI escribe cargos o áreas (los datos de la demo usan «Soporte técnico», «Coordinación CRAI», «Comunicaciones CRAI», ficticios) y no nombres de personas. Conviene confirmarlo antes de producción.
- **A4.** Las sugerencias se consideran material de trabajo, no un registro: desaparecen cuando el texto del hallazgo ya existe y no se guardan en ninguna parte.

## Preguntas abiertas de esta spec

- **Q-012** (metas institucionales de indicadores): sin metas no hay criterio institucional de hallazgo ni semáforo. Bloquea cualquier automatización de FR-009.
- **PENDIENTE (sin Q asignada):** el seguimiento no tiene recordatorios ni alertas de vencimiento de las acciones de mejora; la marca «Vencida» solo se ve al abrir la pestaña. ¿Se requiere notificar al responsable y a quién?
- **PENDIENTE (sin Q asignada):** no existe un proceso de aprobación ni de cierre del plan, y los cuatro roles de la pestaña tienen los mismos permisos de escritura. ¿Debe el analista proponer y el admin aprobar?
- **PENDIENTE (sin Q asignada):** no hay forma de retirar un hallazgo ni una acción registrados por error, aunque `C()` ya respeta el borrado lógico.
- **PENDIENTE (sin Q asignada):** el panel de sugerencias anuncia «los últimos 12 meses», pero la parte de comentarios no filtra por fecha y la parte de CSAT hereda los filtros del dashboard aunque la pestaña no los muestre. Ver `plan.md`.
