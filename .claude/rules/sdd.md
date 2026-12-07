---
paths:
  - "specs/**"
---
# Reglas para especificaciones (SDD)

Complementan el flujo descrito en `CLAUDE.md`; no lo repiten.

## Obligatorio

- Cada spec vive en `specs/NNN-nombre-corto/`, con `NNN` correlativo (la siguiente es `002`), y contiene `spec.md`, `plan.md`, `tasks.md`, `acceptance-criteria.md` y `test-cases.md`.
- La cabecera de `spec.md` declara: estado de la spec, implementación, verificación, aprobación y fuente.
- Cada `FR` y `NFR` cita su fuente: documento de `references/source-documents/`, PDR, BR o mensaje del equipo con fecha. Sin fuente, no hay requisito: se crea una `Q-xxx`.
- Las reglas de negocio se citan por `BR-xxx` desde `docs/product/business-rules.md`; no se copian. Una regla nueva se agrega allí primero.
- Cada `AC` traza a uno o más `FR` y se escribe como Dado / Cuando / Entonces, observable y medible.
- Cada `TC` traza a un `AC` e indica entorno, datos (ficticios) y resultado esperado concreto.
- Cada `T-xxx` traza a `FR` o `NFR` y a `AC`. No hay tareas huérfanas.
- AS-IS y TO-BE se documentan con un diagrama Mermaid cuando hay un cambio de flujo.
- Las ambigüedades críticas de negocio, seguridad o arquitectura bloquean el paso a `plan.md`: se registran en `docs/handoff/open-questions.md`.
- Los ID no se reutilizan. Lo retirado se marca `DEPRECATED`.

## Recomendado

- Sección «Supuestos» (A1, A2…) para las decisiones menores y reversibles.
- Sección «Fuera de alcance» explícita.
- Revisar `docs/product/project-status.md` para no especificar lo que ya existe.
