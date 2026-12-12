---
paths:
  - "docs/**"
  - "specs/**"
  - "CLAUDE.md"
  - "README.md"
---
# Reglas de documentación

## Obligatorio

- Cada documento empieza con su responsabilidad y no repite el contenido de otro: enlaza por ruta o cita por ID.
- Cada hecho importante indica su fuente (código `S00`…`S12`, `CODE`, `CAT`, PDR, ADR) según `docs/handoff/source-map.md`.
- Distingue hechos, decisiones, propuestas y supuestos con los estados acordados.
- Lo que no se sabe se registra en `docs/handoff/open-questions.md` con lo que depende de ello; no se rellena.
- Actualiza la documentación en el mismo cambio que el código: estado (`project-status.md`), decisiones (PDR o ADR), preguntas y `progress.md`.
- Los enlaces internos son relativos y deben resolver a un archivo existente.
- `CLAUDE.md` se mantiene por debajo de unas 200 líneas, solo con información transversal.
- No crees archivos vacíos ni plantillas sin completar.
- Español de Colombia, con tildes; términos del vocabulario fijo.

## Recomendado

- Tablas para inventarios, Mermaid para flujos, frases cortas.
- Al detectar una contradicción entre documentos, corrige el documento responsable y registra la corrección en `progress.md`.
