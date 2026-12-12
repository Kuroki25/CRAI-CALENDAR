# Reglas de negocio para agentes

## Obligatorio

- La fuente única de reglas es `docs/product/business-rules.md`. Antes de cambiar una validación, ubica su `BR-xxx`. Si la regla no existe, no la inventes: créala como propuesta con su fuente, o registra una `Q-xxx`.
- No cambies valores de catálogo ni de configuración (duraciones, capacidades, límites, horarios, tolerancia, cancelación) en el código: son datos administrables.
- Conserva los mensajes al usuario de las validaciones existentes; si cambian, el cambio es parte de la spec.
- Toda reserva nueva pasa por las validaciones BR-010…BR-021, incluida la aceptación de recomendaciones con su versión.
- Las encuestas no se duplican ni se reescriben; las preguntas se agregan con un ID nuevo y una versión (`versionPreguntas`), y se conserva el histórico.
- El perfil del usuario es uno solo y se sincroniza entre «Mis datos», encuestas y reserva (BR-059). Al cambiar de tipo se borran los datos del tipo anterior.
- No inventes plazos de respuesta, metas de indicadores ni procesos institucionales: si faltan, son preguntas abiertas.
- Los datos de la demo no se mezclan con los de la plataforma.

## Recomendado

- Al implementar una regla en el cliente, anota en `docs/engineering/security.md` cómo se validará en el servidor.
