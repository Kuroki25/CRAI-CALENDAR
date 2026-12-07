---
name: plan-feature
description: Genera plan.md y tasks.md de una spec SDD de CRAI Reserva ya clarificada, ubicando el cambio en la arquitectura existente sin elegir un stack nuevo. Úsala después de create-spec, cuando no quedan preguntas críticas abiertas.
argument-hint: "[ruta de la spec, p. ej. specs/002-nombre]"
---
# plan-feature

## Cuándo usarla
La spec existe y no tiene preguntas críticas abiertas de negocio, seguridad o arquitectura.

## Entradas requeridas
- Ruta de la spec.
- Confirmación de que sus `Q-xxx` críticas están resueltas.

## Documentos a consultar
- `docs/architecture/current-architecture.md` (archivos, orden de carga, patrón de envoltura).
- `docs/architecture/technical-decisions.md` (ADR vigentes; ADR-006 pendiente).
- `docs/architecture/data-model.md` si toca la persistencia.
- `docs/engineering/security.md` si toca datos, roles o reservas.
- `docs/handoff/prototype-inventory.md` (deuda y riesgos).
- Código en `references/original-prototype/prototipo-unificado/js/`, solo de lectura.

## Procedimiento
1. Para cada FR y NFR, define el enfoque técnico:
   - módulo o archivo;
   - funciones existentes que reutiliza o envuelve;
   - estado nuevo;
   - datos nuevos.
2. Identifica la capa afectada (interfaz, reglas, persistencia, autenticación, notificaciones, reportes) y la validación de servidor prevista.
3. Lista riesgos (R-xx, TD-xx) y si el cambio aumenta o reduce deuda.
4. Si hay una decisión técnica nueva, redacta el ADR como PROPOSED.
5. Escribe `tasks.md`:
   - tareas `T-xxx` pequeñas y ordenadas;
   - cada una con su FR o NFR y su AC;
   - estado TODO.
6. Incluye las tareas de pruebas (TC) y de documentación.

## Validaciones
- Ninguna tarea sin traza.
- No se introduce stack, framework ni servicio sin ADR aprobado.
- No se modifica `base.js` sin justificarlo.

## Resultado esperado
`plan.md` y `tasks.md` en la carpeta de la spec, más los ADR propuestos si los hay.

## Restricciones
No implementes. No cambies el alcance de la spec: si hace falta, vuelve a create-spec.
