# Reglas de pruebas y verificación

## Obligatorio

- Nada pasa a `VERIFIED` sin evidencia reproducible: script o pasos, fecha, entorno (prototipo local, versión publicada o producción) y resultado.
- Toda tarea que cambie comportamiento agrega o actualiza su `TC` en la spec y la prueba automatizada correspondiente cuando exista la suite.
- Antes de cerrar un cambio, ejecuta los escenarios de regresión de `docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos` que toque el cambio.
- Prueba en escritorio (1366 × 900) y en celular (iPhone 13 emulado): sin errores de página ni desplazamiento horizontal.
- Las pruebas no dependen de CDN ni de servicios externos: bloquéalos o sírvelos localmente.
- Los datos de prueba son ficticios; nunca datos de la versión publicada.
- Si una prueba falla, se informa la falla; no se ajusta la prueba para que pase sin justificarlo.

## Recomendado

- Guardar la evidencia nueva junto a la spec (`specs/NNN-*/evidence/`) y citarla en `docs/handoff/progress.md`.
- Preferir aserciones sobre el estado (`S.u`, `S.mis`) y el DOM, además de las capturas.
