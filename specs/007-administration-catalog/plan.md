# Spec 007 · Plan técnico

> Describe **cómo está implementada** la administración en el prototipo (corte 2026-12-04) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Todo vive en el bloque «administración» de `base.js` (líneas 491 a 770), sin archivos ni rutas propias: una sola ruta (`#admin`), una tabla de pestañas y un formulario genérico que se configura con datos.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Rol | `rol()` devuelve `superadmin` (dueño del artefacto), el rol de `roles/{uid}`, `atencion` por omisión para editores, o `usuario`. `ROLN` da las etiquetas; `modulos.js` le agrega `responsable` y `analista` | FR-001, FR-016, NFR-001 |
| Pestañas | `TABS` como lista `[id, título, roles, grupo]`; los módulos de experiencia hacen `TABS.push(...)` con el grupo `'exp'`. `renderSideNav` filtra por `rol()` y agrupa; `renderAdminTools` pinta el encabezado y las herramientas; `renderAdminBody` despacha al cuerpo | FR-001, FR-002, FR-003 |
| Formulario genérico | `openForm(titulo, campos, valor, onSave)` sobre `#dlg` con `fieldHTML` y `readFields`. Tipos: `text`, `number`, `date`, `hora`, `textarea`, `select`, `toggle`, `checks`, `dias`, `file`, `lines` y `campos` | FR-004, FR-009, FR-012…FR-015 |
| Registro CRUD | Objeto `CRUD` con una entrada por colección (`recursos`, `ubicaciones`, `grupos`, `categorias`, `caracteristicas`, `tiposUsuario`): etiqueta, campos, columnas, validación (`check`) y valores por defecto. `formCRUD`, `crudTable` y `bindCrud` sirven a las seis | FR-004, FR-006, FR-008, FR-012 |
| Borrado lógico | `activo` y `eliminado` como banderas; `C()` filtra eliminados y `act()` inactivos. `bindCrud` bloquea eliminar un recurso con reservas activas futuras | FR-008, NFR-004 |
| Campos de formulario | `camposToText` y `textToCampos` convierten entre la lista de objetos y el texto línea a línea; `camposDe(r)` concatena los del grupo y los de la categoría; `campoHTML` los pinta con prefijo `x_` y `crearReserva` los valida y los guarda en `extra` | FR-013 |
| Bloqueos | `nuevoBloqueo` recorre las fechas (tope de 62), hace `claim` por día con el estado del tipo y guarda `bloqueos/{BLQ-…}`. `bBloqueos` lista los vigentes y `release` libera al retirar | FR-009…FR-011 |
| Políticas | `bPoliticas` muestra `cfg/general` en una lista de definiciones y lo edita con `openForm` + `saveCfg` (`update` si existe, `set` si no). Los cupos por tipo de usuario reutilizan el registro CRUD | FR-014, FR-015 |
| Usuarios y roles | `bUsuarios` usa `S.user.search()` para buscar y `S.user.profiles(ids)` para los nombres; escribe `roles/{uid}` con `{rol, asignado}` y lo borra al retirar. El cumplimiento se calcula de `allItems()` | FR-016, FR-017 |
| Configuración | `bConfig` sube el logotipo con `S.assets.upload(file)` y guarda `logoAssetId`; muestra el estado real del correo y de las integraciones; retira los recursos `demo` | FR-018…FR-020 |
| Auditoría | `audit(accion, detalle)` escribe `auditoria/{AAAA-MM-DD}.entradas[id]` con `{t, uid, rol, accion, detalle}` (detalle recortado a 400 caracteres) y solo si `S.edit`. `init` se suscribe a los 31 documentos más recientes; `bAuditoria` muestra hasta 400 filas | FR-021, FR-022, NFR-002 |
| Diferencias por versión | En `prototipo-unificado` y en la demo, `S.uid` se fuerza a `DEMO_UID` (`'demo-estudiante'`) y el identificador real queda en `S.realUid`: la auditoría registra el identificador de demostración. En la plataforma, `S.uid = await user.id()`. La barra de vista (`.demobar`) para alternar entre usuario y administración solo existe en el prototipo y en la demo | NFR-001 |

## Riesgos y deuda

- **SEC-04 (NFR-001):** el rol y la visibilidad se calculan en el cliente; cualquier editor del artefacto puede escribir el catálogo, las políticas y la auditoría. No usar este panel como control de acceso real.
- **NFR-002:** la auditoría es editable por los administradores y no tiene retención definida.
- **R-05 / TD-003:** `TABS` y `ROLN` se extienden por envoltura desde cuatro archivos; el orden de carga define qué pestañas existen y con qué roles.
- **TD-005:** `bloqueos` y `ocupacion` se escriben en dos operaciones; si falla la escritura del bloqueo tras el `claim` quedan franjas ocupadas sin registro (en reservas esto se compensa con `release`).
- **TD-001 / ADR-009:** los catálogos de perfil no se administran aquí, así que el panel no cumple todavía la promesa de S01 §17 para programas, facultades y dependencias.
- **TD-011:** no hay suite versionada; la verificación de F-08 está «Reportada» sin scripts conservados.
- **R-04:** el panel se suscribe a `reservas` y `perfiles` completos para calcular cumplimiento.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-010 en adelante.

1. Revisión y aprobación de esta spec por el CRAI.
2. Verificar los AC con scripts conservados: hoy ninguno tiene evidencia (los escenarios de regresión 4 y 14 son los primeros).
3. Decidir retención e inmutabilidad de la auditoría y qué acciones se registran (NFR-002).
4. Decidir si `responsable` y `analista` deben ver alguna pestaña del módulo de reservas.
5. Festivos y cierres (Q-025), para no depender de un bloqueo por recurso.
6. Identificador estable de los campos adicionales (supuesto A2).
7. Autorización en el servidor por rol (spec 023) y registro inmutable de auditoría.
