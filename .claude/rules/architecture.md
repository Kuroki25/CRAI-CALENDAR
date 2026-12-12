# Reglas de arquitectura

## Obligatorio

- No elijas ni introduzcas un stack, framework, base de datos o servicio de producción sin un ADR aprobado en `docs/architecture/technical-decisions.md` (ADR-006 está pendiente).
- No modifiques la base del prototipo (`base.js`) para agregar funcionalidad: extiende con un módulo que envuelva la función (`{const f0=fn; fn=function(){…}}`). Si es inevitable tocar la base, el plan lo justifica y lo aprueba una persona.
- Respeta el orden de carga: `datos-catalogo` → `runtime-local` → `base` → `modulos` → `unificado` → `fin-reserva` → `perfil-encuesta` → `enc-general-def` → `encuesta-general`. Un módulo nuevo declara dónde va y por qué.
- Toda E/S pasa por `claude.use()` (ADR-003). No accedas a `localStorage` para datos de negocio: solo para preferencias del visitante, siempre dentro de try/catch.
- No dupliques lógica de disponibilidad: usa `stBase`, `rangeFree` y `estadoRango`.
- No crees colecciones ni tablas nuevas sin actualizar `docs/architecture/data-model.md` y las reglas de acceso.
- Una decisión técnica nueva se registra como ADR en el mismo cambio.

## Recomendado

- Preferir funciones puras para las reglas, que luego se pueden probar con pruebas unitarias.
- Señalar en el plan toda deuda que el cambio aumente o reduzca (TD-xx).
