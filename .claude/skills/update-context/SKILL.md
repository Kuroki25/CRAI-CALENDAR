---
name: update-context
description: Actualiza la documentación de CRAI Reserva después de una decisión, un cambio de código o un hallazgo, manteniendo una sola fuente de verdad por tema y los estados correctos. Úsala al cerrar una tarea, al aprobarse o rechazarse algo, o al descubrir una contradicción entre documentos.
---
# update-context

## Cuándo usarla
- Se tomó una decisión.
- Cambió el estado de una funcionalidad.
- Apareció una regla, deuda, riesgo o pregunta nueva.
- Se encontró una contradicción.

## Entradas requeridas
- Qué cambió, con su fuente: mensaje con fecha, evidencia, commit.

## Documentos a consultar
Ver la tabla «Dónde buscar» de `CLAUDE.md` para ubicar el documento responsable.

## Procedimiento
1. Ubica el **documento responsable** del hecho:
   - estado → `project-status.md`
   - regla → `business-rules.md`
   - decisión de producto → `product-decisions.md`
   - decisión técnica → `technical-decisions.md`
   - pregunta → `open-questions.md`
   - deuda o riesgo → `prototype-inventory.md`
   - tokens → `design-system.md`
2. Edita solo ese documento; en los demás, cita el ID.
3. Asigna el ID siguiente sin reutilizar. Lo retirado se marca `DEPRECATED` y no se borra.
4. Si una pregunta se resolvió: márcala `RESUELTA` con fecha y crea el PDR o ADR.
5. Revisa los enlaces que apuntan a lo cambiado.
6. Agrega una línea en `docs/handoff/progress.md`.

## Validaciones
- Sin contradicciones entre documentos sobre el mismo hecho.
- Estados correctos: lo implementado no es aprobado por sí solo y VERIFIED indica el entorno.
- Sin datos personales ni secretos.

## Resultado esperado
Documentos actualizados y una lista de archivos tocados.

## Restricciones
- No cambies decisiones aprobadas sin una nueva decisión de una persona.
- No edites `references/`.
