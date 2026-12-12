---
name: verify-feature
description: Verifica los criterios de aceptación de una spec de CRAI Reserva ejecutando sus casos de prueba y guardando evidencia reproducible. Úsala al terminar una implementación o para comprobar que algo marcado como implementado realmente funciona.
argument-hint: "[ruta de la spec] [AC-xxx opcional]"
---
# verify-feature

## Cuándo usarla
- Después de implement-feature.
- Para auditar una funcionalidad IMPLEMENTED sin evidencia, por ejemplo los AC «No verificado» de la spec 001.

## Entradas requeridas
- Ruta de la spec.
- Entorno: prototipo local (paquete por `file://` o prototipo servido), versión publicada o producción.

## Documentos a consultar
- `acceptance-criteria.md` y `test-cases.md` de la spec.
- `docs/engineering/testing-strategy.md` (cómo reejecutar, escenarios de regresión).

## Procedimiento
1. Prepara el entorno con datos ficticios, bloqueando CDN y fuentes externas.
2. Ejecuta cada TC en escritorio (1366 × 900) y celular (iPhone 13 emulado). Registra el resultado observado, no el esperado.
3. Ejecuta los escenarios de regresión que toque el cambio.
4. Guarda la evidencia (script, salida y capturas) en `specs/NNN-*/evidence/AAAA-MM-DD/`.
5. Actualiza la columna de verificación de `acceptance-criteria.md`: `VERIFIED (entorno, fecha, evidencia)` o `FALLA (motivo)`.
6. Informa los AC fallidos con pasos para reproducir.

## Validaciones
- Cada VERIFIED tiene evidencia que otra persona puede reproducir.
- Nunca se ajusta una prueba para que pase sin justificarlo.

## Resultado esperado
Informe por AC (pasa, falla o no ejecutable con su motivo), evidencia guardada y criterios actualizados.

## Restricciones
- No corrijas código en esta skill: reporta. La corrección vuelve a implement-feature.
- No uses datos personales reales.
