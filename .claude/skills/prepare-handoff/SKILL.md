---
name: prepare-handoff
description: Deja el estado de la sesión de trabajo de CRAI Reserva listo para que otra persona o agente continúe sin depender del historial de la conversación. Úsala al final de cada sesión o antes de pausar un trabajo largo.
---
# prepare-handoff

## Cuándo usarla
Al terminar una sesión, al pausar o al cambiar de responsable.

## Entradas requeridas
Lo hecho en la sesión: tareas, cambios, decisiones, evidencias y versiones publicadas.

## Documentos a consultar
- `docs/handoff/progress.md`
- `docs/handoff/open-questions.md`
- `docs/product/project-status.md`

## Procedimiento
1. Agrega al inicio de «Entradas» de `progress.md` una entrada con:
   - fecha y título;
   - qué se hizo (con `T-xxx`, `F-xx`);
   - evidencias (rutas);
   - decisiones nuevas (PDR o ADR);
   - preguntas nuevas;
   - versiones publicadas, con la anterior para volver atrás.
2. Actualiza «Estado actual»: próxima tarea recomendada (una, concreta) y bloqueos.
3. Comprueba que `project-status.md` y las tareas de la spec reflejen lo hecho (si no, usa update-context).
4. Lista los archivos relevantes para retomar.

## Validaciones
- Otra persona puede continuar leyendo solo `CLAUDE.md` y `progress.md`.
- Nada queda solo en el historial de la conversación.

## Resultado esperado
`progress.md` actualizado y un resumen breve para la persona.

## Restricciones
No incluyas datos personales ni secretos. No marques como hecho lo que no tiene evidencia.
