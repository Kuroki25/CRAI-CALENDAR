# Registro de progreso

> Responsabilidad: continuidad entre sesiones. Se lee al empezar y se actualiza al terminar (skill `prepare-handoff`). Entradas en orden cronológico inverso. No reemplaza a [../product/project-status.md](../product/project-status.md), que es el estado por funcionalidad.

## Estado actual (2026-12-04)

- **Prototipo funcional publicado** con el diseño unificado en las versiones plataforma estable, demo, prototipo y paquete. No hay producción institucional.
- **Paquete de contexto de ingeniería** creado: este repositorio. Es la nueva fuente de verdad documental; `documentacion.html` del paquete queda como histórica (TD-010).
- **Próxima tarea recomendada:**
  1. Revisar este paquete con el equipo CRAI.
  2. Resolver Q-001 (aprobación formal de la spec 001 y texto de su §11).
  3. Iniciar la línea base de regresión (paso 1 de [../engineering/migration-strategy.md](../engineering/migration-strategy.md#transición-incremental-propuesta)).
- **Bloqueos:**
  - Q-007 (TI)
  - Q-002 (planos)
  - Q-019 (datos de la versión publicada antes de migrar)
  - Q-020 (lista de programas)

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
