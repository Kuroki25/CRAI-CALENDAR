# 029 · Plan

Spec *as-is*: no hay implementación nueva. El plan es **cómo mantenerla útil**:

1. Todo cambio al Calendario se hace desde `fusion/` (ADR-005, ADR-014) y cita el `FR` de esta spec que toca.
2. Antes de aceptar una versión nueva del Calendario, se reejecutan las suites de 026–028 y se revisa que sigan existiendo las funciones globales que la fusión envuelve (TD-018).
3. Las reglas `sin aprobación` (BR-084, BR-086, BR-087) se confirman con el CRAI; las respuestas pasan a PDR.
4. Los `AC` en `UNKNOWN` se convierten en pruebas cuando exista la suite versionada (spec 022, TD-022).
