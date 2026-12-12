# Spec 006 · Plan técnico

> Describe **cómo está implementado** en el prototipo (corte 2026-12-04) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Un único bloque de `modulos.js` («EQUIPOS: CÓDIGOS DE BARRAS Y SOLICITUDES DE MANTENIMIENTO», líneas 723–841) que **envuelve** funciones de `base.js` y del propio módulo de experiencia, sin modificar la base (ADR-005). No hay archivo ni CSS propios: el estilo del símbolo vive en `.bcwrap` de `css/estilos.css`.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Identidad del equipo | Campos del recurso: `codigo` (`PC-NN`), `codigoBarras` y `codigoBarrasProvisional`. No hay colección nueva | FR-001, FR-002, FR-003 |
| Registro y validación | Envoltorios de `CRUD.recursos.f`, `.cols` y `.check`: campo, columna y unicidad. `okBarcode` restringe a ASCII imprimible de 1 a 40 caracteres | FR-004, FR-005 |
| Code 128 | Tabla `C128` de 107 patrones, `c128bars` (start B, dígito de control módulo 103, stop) y `code128SVG`. Implementación propia, sin dependencia (ADR-007) | FR-006 |
| Ficha pública | Envoltorio de `ficha` que añade el bloque del código y el botón `#fRep`; `xIrMantenimiento` precarga `S.x.prefill` y navega a `#solicitud` | FR-007, FR-009 |
| Mis reservas | Envoltorio de `renderMis` que agrega `[data-rep]` solo a reservas `confirmada`, `en_curso` o `finalizada` de equipos con código | FR-009 |
| Etiquetas PDF | `xEtiquetas` con jsPDF 2.5.1 por CDN: hoja carta, 24 etiquetas (3 × 8) de 186 × 88 pt, escala del símbolo limitada a 1,1, descarga por `S.downloads.save` y `audit` | FR-008, NFR-002 |
| Formulario de reporte | `xMantHTML` (sección `#xcMant` oculta hasta elegir el tipo), `xMantBind` (grupos de causas según `XFALLA`, lectura del código), `xMantLeer` y `xMantDatos` | FR-010, FR-011, FR-013, FR-014 |
| Causas | `cfg/experiencia.causasHardware` y `.causasSoftware`, editables con `openForm` tipo `lines` desde `xCausasPanel`/`xCausasBind` | FR-012, NFR-006 |
| Lectura del personal | Envoltorio de `validarCodigo`: si `xRecPorBarra` encuentra un recurso, pinta la ficha operativa en `#chkOut`; si no, delega en la función original | FR-016 |
| Mantenimiento del caso | `xMantPanel` + `xMantBindStaff`: `S.db.doc('recursos/'+id).update({estado})`, `confirmDlg` con el conteo de reservas activas, `audit` y `xCasoUpd` con nota de estado | FR-017, FR-019 |
| No reservable | Se reutiliza la base: `stBase` devuelve `mnt`/`na` y `validar` rechaza. **No se duplica lógica de disponibilidad** | FR-018 |
| Informes e indicadores | `XINFORMES.push` y `xRepMantenimiento` sobre los casos de tipo `mantenimiento`; `xCausasCnt` alimenta los gráficos de indicadores | FR-020 |

## Riesgos y deuda

- **R-05** (orden de carga): todos los envoltorios exigen que `modulos.js` se cargue después de `base.js`. Si `ficha`, `renderMis` o `validarCodigo` cambian de firma en la base, el bloque se rompe en silencio.
- **SEC-04**: el rol se decide en el cliente; retirar un equipo de reservas y editar su código de barras deben validarse en el servidor (NFR-004).
- **SEC-05**: jsPDF por CDN sin SRI. Las pruebas deben servirlo localmente (`jspdf@2.5.1`).
- **TD-011**: no hay suite de pruebas versionada; F-07 quedó «Reportada» sin scripts.
- **Q-005**: mientras falten los 8 códigos, las etiquetas de esos equipos salen con un valor provisional que no corresponde a ninguna etiqueta física.
- Dato faltante (`PENDIENTE (sin Q asignada)`): `marca` y `modelo` en «Por definir».

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-012 en adelante.

1. Recibir los 8 códigos de barras y reemplazar los provisionales (Q-005).
2. Decidir qué pasa con `marca` y `modelo` y con el estado «fuera de servicio» frente a `mantenimiento`.
3. Verificar los AC con scripts conservados en `specs/006-computers-maintenance/evidence/`.
4. Pruebas unitarias de `c128bars` (dígito de control) y `okBarcode`.
5. Definir el correo de soporte técnico (`correoSoporte`) y la validación en servidor del cambio de estado.
6. Revisión y aprobación del circuito por el CRAI.
