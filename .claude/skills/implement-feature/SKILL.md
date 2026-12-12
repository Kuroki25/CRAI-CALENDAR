---
name: implement-feature
description: Implementa tareas aprobadas de una spec SDD de CRAI Reserva, una a la vez, con cambios mínimos y sin tocar los originales de references/. Úsala solo cuando la persona lo pida explícitamente y la spec y el plan estén aprobados.
disable-model-invocation: true
argument-hint: "[ruta de la spec] [T-xxx]"
---
# implement-feature

## Cuándo usarla
La spec tiene un `plan.md` y un `tasks.md`, y una persona del CRAI autorizó implementar.

## Entradas requeridas
- Ruta de la spec y tarea(s) `T-xxx`.
- Directorio de trabajo donde vive el código editable: **nunca** `references/`.

## Documentos a consultar
- La spec (FR, AC, TC) y su plan.
- `.claude/rules/frontend.md`, `ui-ux.md`, `business-rules.md` y `security.md`.
- `docs/design/component-inventory.md` para reutilizar componentes.

## Procedimiento
1. Confirma la tarea, su FR y su AC. Si algo es ambiguo, detente y pregunta.
2. Busca lo existente que se pueda reutilizar o envolver (art. 11 de la constitución).
3. Haz el cambio mínimo, respetando el orden de carga, los prefijos CSS, los tokens, `esc()` y el vocabulario.
4. Ejecuta los TC de la tarea y los escenarios de regresión afectados. Revisa también 390 px.
5. Marca la tarea como DONE en `tasks.md` solo si sus TC pasan.
6. Repite para la siguiente tarea. Al terminar, usa `verify-feature`.

## Validaciones
- Sin errores en la consola.
- Sin desplazamiento horizontal en celular.
- Sin colores literales nuevos.
- Sin textos de catálogo escritos a mano.

## Resultado esperado
Código cambiado, tareas actualizadas y evidencia de los TC ejecutados.

## Restricciones
- No publiques ni cambies la versión estable sin instrucción explícita (art. 18 de la constitución).
- No toques módulos fuera del plan.
- No declares nada VERIFIED: eso lo hace verify-feature.
