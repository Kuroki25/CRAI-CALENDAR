# Spec 011 · Plan técnico

> Describe **cómo está implementado** en el prototipo y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Todo vive en el bloque «planes de acción» de `modulos.js` (líneas 629–643), reusando la base sin modificarla (ADR-005): tres funciones y una constante, más un botón en `xTools` y una entrada en `TABS`.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Pestaña | `TABS.push(['xplanes','Planes de acción',['superadmin','admin','analista','responsable'],'exp'])`; el arreglo de roles se escribe literal, **no** reusa `XA`, `XAN` ni `XR`. Texto guía en `XLEAD.xplanes` | FR-001 |
| Encabezado y acción | `xTools` agrega `#xpNew` («Nuevo hallazgo»). La pestaña **no** pinta `xFiltrosHTML` | FR-001, FR-002 |
| Datos | Un documento por hallazgo en `planes/{id}` con `acciones` embebidas; `id` autogenerado por `collection('planes').doc()`; el id de la acción es `'a'+Date.now().toString(36)+rnd(3)`. Escritura por `update({acciones:{[id]:…}})`, que fusiona sin reescribir las demás | FR-003, FR-012 |
| Formularios | `openForm` de la base, con `type:'select'`, `'date'`, `'textarea'` y `'file'`. La validación de obligatorios la hace `readFields`; la de fechas, el `onSave` de `xAccionForm` | FR-002, FR-003, FR-005 |
| Estados | Constante `XPEST` como única fuente de las cuatro etiquetas; alimenta el `select` y la columna «Estado» | FR-004 |
| Seguimiento | Cálculo en el render: `fin`, `venc`, `pf` sobre el aplanado `A = P.flatMap(…)`. Sin estado persistido | FR-006, FR-007 |
| Sugerencias | `sug` se arma en cada render con `xRange(addDays(hoy(),-365),hoy())` y `xComentarios()`, y se filtra por igualdad exacta del texto del hallazgo | FR-008, FR-009 |
| Evidencias | `openForm` sube el archivo por `S.assets.upload` y devuelve `archivoAssetId`; `xAccionForm` lo acumula en `archivos` y borra la clave temporal. El enlace apunta a `/_blob/<id>` | FR-010 |
| Auditoría | `audit(accion, detalle)` de la base, que escribe en `auditoria/{fecha}` solo si `S.edit` | FR-011 |

## Riesgos y deuda

- **R-05 (orden de carga):** `modulos.js` se carga después de `base.js`; `xbPlanes` depende de `openForm`, `tbl`, `audit`, `C` y `get` de la base, y de `XDEF`, `xRange`, `xGrupo` y `xComentarios` del mismo archivo.
- **Defecto de filtros (sin TD asignada):** `xbPlanes` llama a `xRange`, que lee los filtros globales `S.x.d` (tipo de usuario, programa, facultad, servicio, categoría, encuesta). Como la pestaña no muestra `xFiltrosHTML`, las sugerencias cambian de forma invisible según lo que se haya dejado puesto en «Dashboard de experiencia» o «Informes». Es el mismo patrón de Q-017 en los informes.
- **Defecto de alcance temporal (sin TD asignada):** el texto del panel dice «Calculados con los últimos 12 meses», pero `xComentarios()` declara `const d=S.x.d` y **no lo usa para filtrar por fecha**: la parte de comentarios recorre todas las respuestas y todos los casos, sin límite de 12 meses. Solo la parte de CSAT respeta la ventana.
- **Defecto de evidencia en el paquete local (sin TD asignada):** `runtime-local.js` traduce `/_blob/<id>` a la URL local **solo en `<img src>`** (`fijarImg` + `MutationObserver`). El enlace `<a class="att" href="/_blob/…">Evidencia N</a>` de `xbPlanes` no se traduce y queda roto en el paquete abierto por `file://`.
- **Limitación del adjunto (sin TD asignada):** el `type:'file'` genérico de `fieldHTML` fuerza `accept="image/*"` y no valida tamaño ni tipo. Un acta o un PDF de evidencia no se puede adjuntar, a diferencia de `xAdjuntar` en los casos, que acepta PDF, JPG y PNG hasta 5 MB.
- **TD-001** no aplica: los indicadores vienen de `XDEF` y los servicios, del catálogo en base de datos.
- **Q-012** bloquea cualquier automatización: sin metas no hay umbral institucional que justifique crear un hallazgo.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-006 en adelante.

1. Decidir con el CRAI qué convierte un indicador en hallazgo y con qué meta (Q-012).
2. Decidir si el seguimiento necesita recordatorios o alertas de vencimiento y a quién notificar; si se aprueba, extender `alertas_vencimiento` o crear su equivalente para `acciones_mejora`.
3. Decidir si hace falta separar permisos dentro de la pestaña (proponer / aprobar) y si se puede retirar un hallazgo.
4. Corregir el alcance de las sugerencias: filtros propios en la pestaña y ventana de 12 meses real en la parte de comentarios.
5. Corregir el enlace de evidencia en el paquete local y revisar el `accept` del adjunto.
6. Verificar los AC con scripts conservados en `specs/011-action-plans/evidence/`.
7. Alinear `hallazgos` y `acciones_mejora` con lo implementado (autor y marca de actualización) antes de migrar.
