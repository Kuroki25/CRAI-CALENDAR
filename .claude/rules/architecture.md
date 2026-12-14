# Reglas de arquitectura

## Obligatorio

- No elijas ni introduzcas un stack, framework, base de datos o servicio de producción sin un ADR aprobado en `docs/architecture/technical-decisions.md`. ADR-019, ADR-020 y ADR-021 están aprobados (backend NestJS compartido, PostgreSQL por esquemas, frontend de Calendarios con React): fija versiones verificadas antes de implementar (030/T-004). El frontend de Reservas CRAI sigue pendiente (ADR-006).
- No modifiques la base del prototipo (`base.js`) para agregar funcionalidad: extiende con un módulo que envuelva la función (`{const f0=fn; fn=function(){…}}`). Si es inevitable tocar la base, el plan lo justifica y lo aprueba una persona.
- Respeta el orden de carga: `datos-catalogo` → `runtime-local` → `base` → `modulos` → `unificado` → `fin-reserva` → `perfil-encuesta` → `enc-general-def` → `encuesta-general`. Un módulo nuevo declara dónde va y por qué.
- **Prototipo integrado** (`CRAI-App-Local/`): Reserva y el Calendario CRAI no se editan; todo se agrega en `fusion/` (ADR-014) y a los `index.html` solo se les añaden etiquetas `<script>`/`<link>`. Las etiquetas van al final, salvo `ruta-temprana-calendario.js` (ADR-015). El orden está en `docs/architecture/integrated-prototype.md#orden-de-carga`. Personas, áreas y servicios solo en `fusion/datos-crai.js`; si cambian, sube `versionSemilla` y respeta `editadoPorCRAI`. `puente.js` nunca escribe.
- Toda E/S pasa por `claude.use()` (ADR-003). No accedas a `localStorage` para datos de negocio: solo para preferencias del visitante, siempre dentro de try/catch.
- No dupliques lógica de disponibilidad: usa `stBase`, `rangeFree` y `estadoRango`.
- No crees colecciones ni tablas nuevas sin actualizar `docs/architecture/data-model.md` y las reglas de acceso.
- Una decisión técnica nueva se registra como ADR en el mismo cambio.

## Recomendado

- Preferir funciones puras para las reglas, que luego se pueden probar con pruebas unitarias.
- Señalar en el plan toda deuda que el cambio aumente o reduzca (TD-xx).
