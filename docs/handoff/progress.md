# Registro de progreso

> Responsabilidad: continuidad entre sesiones. Se lee al empezar y se actualiza al terminar (skill `prepare-handoff`). Entradas en orden cronológico inverso. No reemplaza a [../product/project-status.md](../product/project-status.md), que es el estado por funcionalidad.

## Estado actual (2026-12-07)

- **Prototipo funcional publicado** con el diseño unificado en las versiones plataforma estable, demo, prototipo y paquete. No hay producción institucional.
- **Paquete de contexto de ingeniería** creado: este repositorio, ahora bajo control de versiones local (sin remoto). Es la nueva fuente de verdad documental; `documentacion.html` del paquete queda como histórica (TD-010).
- **El proyecto está especificado completo:** 23 specs en [../../specs/README.md](../../specs/README.md) cubren F-01 a F-25, la deuda y la preparación para producción. **El stack sigue sin decidir (ADR-006 PENDING):** ninguna spec lo elige.
- **Próxima tarea recomendada:**
  1. Revisar las specs con el equipo CRAI y responder las preguntas de prioridad A, que ahora son **12**: Q-001, Q-002, Q-007, Q-011, Q-017, Q-019, Q-028, Q-030, Q-031, Q-032, Q-050 y Q-052. Cuatro de ellas son nuevas y de privacidad (Q-030, Q-031, Q-032, Q-052).
  2. Atender los defectos de TD-014, que producen informes que se contradicen o afirman lo que no pueden saber.
  3. Iniciar la suite de regresión (spec 022, paso 1 de [../engineering/migration-strategy.md](../engineering/migration-strategy.md#transición-incremental-propuesta)).
- **Bloqueos:**
  - Q-007 y Q-050 (TI: esquemas, SSO, correo)
  - Q-002 (planos)
  - Q-019 y Q-052 (datos personales de la versión publicada antes de migrar)
  - Q-020 y Q-057 (lista institucional de programas)
  - ADR-006 (stack), que bloquea las specs 020 y 023

## Versiones publicadas

Son artefactos privados del entorno de Claude, salvo la demo, compartida con la organización.

| Versión | Identificador del artefacto | Última versión | Versión anterior al diseño unificado |
|---|---|---|---|
| Plataforma estable | `6yThw1JHbXWktPi4c4AULZ` | v22 (2026-12-04, diseño unificado) | v21 |
| Demo | `3ghBUkib68vaVyfqgJwmjd` | v20 | v17 |
| Prototipo unificado | `XDq9udz4zEAgvWU8aMcZ8m` | v16 | — |
| Documento de contexto | `YG8rqFD5u6zUE1QX9281VB` | rev. 13 (2026-12-03) | Desactualizado: no incluye lo del 2026-12-04 |

Los snapshots de la última versión están en `references/original-prototype/version-publicada/`.

## Entradas

### 2026-12-07 · Verificación del paquete y especificación completa en SDD

**Qué se pidió.** Verificar la información ya registrada y especificar el proyecto completo con SDD, dejando todo en un repositorio local. Ante la ambigüedad de «proyecto completo» se preguntó al equipo: la respuesta fue **el juego completo de specs, sin elegir stack**. ADR-006 sigue `PENDING` y ninguna spec lo toca.

**Repositorio.** Git local, sin remoto. Tres commits: línea base, protección de finales de línea y el conjunto de specs. Antes de la línea base se configuró `.gitattributes` con `* -text` y `core.autocrlf false`, porque la conversión de CRLF habría **modificado los archivos originales de `references/`**, que son de solo lectura.

**Verificación de lo ya registrado: sin contradicciones en las cifras.** Coinciden con el código y los datos los 9 tipos de espacio, los 63 recursos activos de 64, los 3 pisos, `BASE=15`, el *lease* de 1200 ms, el horario de 7:00 a 21:00 de lunes a sábado, los 30 minutos de cancelación, los 15 de tolerancia, los 8 códigos de barras faltantes de Q-005, los catálogos de perfil (98 / 29 / 6 frente a 75 en `programas`, que confirma TD-001) y el orden de carga de los scripts. **552 enlaces relativos: ninguno roto. Ningún identificador huérfano** entre `F`, `BR`, `PDR`, `ADR`, `Q`, `TD`, `SEC` y `R`.

**Specs nuevas: 002 a 023**, con índice y mapa `F-xx` → spec en [../../specs/README.md](../../specs/README.md). En total 492 `FR`, 185 `NFR`, 537 `AC`, 511 `TC` y 500 `T`. Solo **117 `AC` quedaron `VERIFIED`**: los que respalda un script concreto. El resto dice «No verificado» aunque funcione, porque la evidencia de las pruebas del 2026-12-03 no se conservó.

**Lo que la verificación encontró.** Redactar las specs leyendo el código destapó defectos que la documentación no registraba:

- **Informes que afirman lo que no pueden saber.** `xComentarios()` declara el periodo y nunca lo lee, así que el análisis de comentarios ignora los filtros: en `informe-pdf-pagina1.png` el mismo informe dice «0 encuestas completas» y, cuatro párrafos después, «Se analizaron 252 comentarios» (Q-017, ahora prioridad A). Y como los tres niveles de escalamiento tienen `horas: null`, la columna «Vencidos» vale **siempre 0** (Q-011, ahora prioridad A).
- **Cuatro asuntos de privacidad nuevos**, hoy prioridad A: administración puede ver qué encuestas respondió cada persona en encuestas rotuladas «confidenciales» (Q-030); los informes no tienen umbral mínimo por grupo y publican filas con `n=1`, lo que permite reidentificar (Q-031); los informes 7, 8 y 9 exportan radicados y nombres mientras el pie afirma «Datos agregados, sin información personal» (Q-032); y falta política de retención (Q-052). Se agregó **SEC-09** por un nombre propio real escrito a mano en dos archivos de `references/`, que **no se corrigió** porque esa carpeta es de solo lectura: la decisión es del equipo.
- **Una franja que se queda atascada:** una solicitud pendiente retiene su franja indefinidamente, incluso en fechas pasadas, porque `procesarInasistencias` solo recorre las confirmadas (Q-028, prioridad A).
- **Notificaciones prometidas y no producidas:** BR-055 y S01 §16 anuncian los correos de solicitud recibida, aprobada y rechazada, pero `aprobar` y `rechazar` no encolan nada (Q-029).
- **Seguridad del SQL preparado:** se agregaron **SEC-07** (RLS activado en 5 tablas de 32; quedan sin RLS `tokens_seguimiento`, `cola_correos`, `evaluaciones_reserva`, `auditoria` y otras) y **SEC-08** (la función de creación de reserva solo existe como comentario, y con políticas únicamente `FOR SELECT` el esquema no podría crear una reserva).
- **Deuda nueva:** TD-013 (las funciones de reglas son privadas de su IIFE, así que los casos «unitaria» de `001/TC-011`, `001/TC-012` y `012/TC-008` **no son ejecutables**), TD-014 (cinco defectos confirmados), TD-015 (`bResumen` llama a `salasGrupales` sin guarda, invirtiendo ADR-005) y TD-016 (menores).

**Reglas y preguntas.** Se registraron **22 `BR` nuevas** (BR-022 a BR-029, BR-039, BR-042 a BR-048, BR-061 a BR-072) para reglas que **ya operan en el prototipo** y no estaban documentadas, entre ellas la entrega y devolución de equipos; todas quedan `IMPLEMENTED, sin aprobación`. Y **30 preguntas nuevas**, Q-028 a Q-057.

**Correcciones a la documentación** (regla de `documentation.md`):

- `data-model.md` y `security.md` decían que el enum `rol_app` no incluye `responsable` ni `analista`: **sí los incluye**, porque `crai_experiencia_schema.sql:7-8` los agrega con `ALTER TYPE`. Solo faltarían ejecutando el esquema base aislado. Lo detectaron tres specs por separado.
- `data-model.md`: el tipo de caso del SQL y del código **no** coincide; `mantenimiento` existe en el código y no en el `CHECK` (Q-035).
- `testing-strategy.md`: t9, t10 y t11 usan selectores de un módulo retirado y **no acreditan F-15**; solo t9 interactúa con ellos y por eso falla. t12 se escribió contra la primera versión de la evaluación.
- `open-questions.md`: Q-004 reformulada (el campo `programas.facultad` existe y `xFac` lo lee, pero **los 75 documentos están vacíos**: no falta el campo, faltan los datos) y Q-008 también (**la implementación cumple S09 §2**; el problema de validez está en el instrumento de origen, no en el código, y cambiarlo rompería la comparabilidad).
- `project-status.md`: F-08 ya no dice «Pendiente: —».

**Un error propio, corregido por la verificación.** En el encargo de la spec 019 se afirmó que `r-tv-01` y `r-con-01` eran equipos prestables del catálogo. Es falso: son «Zona Audiovisual 1» (ZA-01) y «Zona Gamer/Videojuegos» (ZG-01), ids heredados reasignados a zonas. El único recurso de los grupos de equipos es `r-por-01`, inactivo y de demo. Los ids de recurso no indican su tipo: hay que leer `categoriaId`.

**Qué no se hizo.** No se eligió stack, no se tocó `references/`, no se ejecutó ningún esquema SQL, no se conectó ninguna integración y no se marcó nada como verificado sin script. No hay remoto configurado.

### 2026-12-04 · Preparación del contexto de ingeniería (S12)

- **Hecho:**
  - inventario de fuentes;
  - extracción de tokens, reglas, roles, modelo de datos y estado desde el código;
  - documentación en `docs/`, especificaciones en `specs/`, instrucciones en `CLAUDE.md` y `.claude/`;
  - referencias organizadas en `references/`.
- **Hallazgos nuevos registrados:**
  - TD-001 (catálogos duplicados);
  - BR-034 (inasistencias manuales);
  - BR-057 (clasificación por palabras clave);
  - SEC-01…SEC-06;
  - inconsistencias de color entre el documento de contexto y el CSS.
- **Sin cambios** en el código ni en las versiones publicadas.

### 2026-12-04 · Cambios funcionales del día

Horas en UTC. Evidencia en `references/verification-evidence/`.

| Hora | Pedido de la usuaria | Resultado | Evidencia |
|---|---|---|---|
| mañana | Listas de «Servicio relacionado» (formación, sin COE, Espacios y tecnología, Break Cultural) | PDR-010, en todas las versiones | t5–t7 |
| mañana | Recomendaciones obligatorias antes de reservar | PDR-011, en todas las versiones | t1–t4, t8–t11 |
| mañana | Aviso de 10 min y evaluación | PDR-012 | t12 |
| mañana | Perfiles dinámicos y encuesta general en 10 secciones | PDR-013, PDR-014 | t14–t16 |
| mañana | Encuesta de experiencia del servicio de reserva (9 preguntas) y panel | PDR-015 | t17 |
| ~14:12 | Botón «Siguiente» verde con texto blanco | PDR-016 | Verificación de estilo computado |
| 14:24 | Íconos «Diligenciar…» | PDR-017 | t18 |
| 14:35 | «Mis datos» según el tipo de usuario | PDR-018 | t19–t21 |
| 15:14 | Filtros de Informes con catálogos vigentes | PDR-019 | t22 |
| 15:23 | «corregir»: nombres completos en el PDF y encabezado que no se desborda | PDR-019 | t24 + `screenshots/estado-actual/informe-pdf-pagina1.png` |
| 16:01 | Demo con el diseño unificado | PDR-023 | t25 |
| 18:25 | Formulario de reserva con el campo por tipo de usuario, sincronizado | PDR-020 | t26, t27 |
| 18:33 | Plataforma estable con la última versión (diseño unificado) | PDR-023 | t28 |

**Funcionalidades verificadas en el prototipo hoy:** F-02, F-14, F-15, F-16, F-17, F-18, F-19, F-20 y F-25.

Resultado común: sin errores de página en escritorio ni en celular emulado.

### 2026-12-02 y 03 (resumen; el historial verbatim no está disponible)

- Construcción de la plataforma (S01) y del módulo de experiencia (S02).
- Catálogo real (9 tipos, 63 recursos), computadores con códigos de barras, salas en grupo.
- Demo y video; análisis del plano interactivo (S03).
- Propuesta de bienvenida (S04); paquete descargable y documento de contexto (S00).
- Especificación de unificación (S05).

## Archivos relevantes para retomar

| Archivo | Para qué |
|---|---|
| `CLAUDE.md` | Punto de entrada |
| [../product/project-status.md](../product/project-status.md) | Qué está hecho |
| [open-questions.md](open-questions.md) | Qué falta decidir |
| `specs/001-unified-availability/` | Primera spec SDD |
| `references/original-prototype/prototipo-unificado/js/` | Código legible |
