---
name: create-spec
description: Crea una especificación SDD nueva en specs/NNN-nombre/ para una funcionalidad o un cambio de comportamiento de CRAI Reserva, con requisitos trazables a fuentes reales. Úsala cuando el equipo CRAI pida algo nuevo o cambie una regla, antes de planificar o implementar.
argument-hint: "[nombre corto de la funcionalidad] [fuente: documento, PDR o mensaje]"
---
# create-spec

## Cuándo usarla
- Hay un pedido nuevo del equipo CRAI o un cambio de comportamiento.
- No usarla para corregir un error que no cambia el comportamiento especificado: eso es una tarea dentro de una spec existente.

## Entradas requeridas
- El pedido, con su fuente: documento adjunto, mensaje con fecha, PDR.
- Nombre corto en kebab-case.

## Documentos a consultar
1. `docs/product/project-status.md`: ¿ya existe algo parecido? (art. 11 de la constitución)
2. `docs/product/business-rules.md`: reglas afectadas (BR).
3. `docs/product/product-decisions.md`: decisiones previas.
4. `docs/design/user-flows.md` y `docs/architecture/shared-state.md` si toca flujos.
5. `specs/001-unified-availability/spec.md` como ejemplo de formato.

## Procedimiento
1. Determina el siguiente número: el mayor `specs/NNN-*` + 1.
2. Crea `specs/NNN-nombre/spec.md` con:
   - cabecera de estado (spec PROPOSED, implementación, verificación, aprobación PENDING, fuente);
   - problema;
   - AS-IS y TO-BE con Mermaid si cambia un flujo;
   - FR y NFR con fuente;
   - dependencias;
   - fuera de alcance;
   - supuestos;
   - preguntas.
3. Cita las reglas por `BR-xxx`. Una regla nueva se agrega como propuesta en `business-rules.md`.
4. Crea `acceptance-criteria.md` (Dado / Cuando / Entonces, trazados a FR) y `test-cases.md` (trazados a AC).
5. Registra cada ambigüedad en `docs/handoff/open-questions.md` (`Q-xxx`) y enlázala desde la spec.
6. Presenta al equipo las preguntas críticas antes de seguir (etapa Clarify).

## Validaciones
- Todo FR tiene fuente; ningún dato inventado.
- Todo AC traza a un FR y todo TC, a un AC.
- No duplica funcionalidades existentes.

## Resultado esperado
Carpeta de la spec con `spec.md`, `acceptance-criteria.md` y `test-cases.md`, las preguntas registradas y un resumen para el equipo.

## Restricciones
- No escribas `plan.md` ni código en esta skill.
- No marques la spec como APPROVED: lo hace una persona del CRAI.
