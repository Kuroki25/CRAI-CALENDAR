---
paths:
  - "**/*.css"
  - "**/*.html"
  - "**/*.js"
  - "docs/design/**"
---
# Reglas de UI y UX

## Obligatorio

- No rediseñes pantallas ni flujos que no estén en la spec aprobada. No cambies la interfaz solo por modernidad.
- Logotipo: solo el original de `references/brand-assets/logos/`, sobre fondo blanco, con al menos 32 px de alto. Sin redibujar ni recolorear.
- Ilustraciones y fotografías: solo las originales. Sin fotos de banco ni planos genéricos.
- El rojo `--rojo` se reserva para la acción clave «Reservar espacio» y el foco. Las acciones principales van en vinotinto.
- Reserva y el Calendario CRAI tienen **sistemas visuales distintos** (Q-069): lo que se agregue usa los tokens de la aplicación donde se pinta, sin colores fijos, y se prueba en claro y en oscuro con contraste ≥ 4,5:1.
- Fotos de personas: solo las entregadas por el CRAI; sin foto, iniciales. Nunca la foto de otra persona ni fotos del personal en capturas versionadas (Q-062).
- El estado nunca se comunica solo con color: siempre con texto o ícono, y `aria-label` en las celdas de la grilla.
- Etiqueta visible en cada campo. El error explica qué pasó y cómo seguir.
- No ajustes en silencio lo que eligió el usuario (fecha, horas, duración, personas): informa y ofrece el ajuste.
- Lo no reservable tiene menos protagonismo que lo disponible.
- Usa el vocabulario fijo de `docs/design/ux-guidelines.md#vocabulario-fijo`.
- Respeta `prefers-reduced-motion`. Las áreas táctiles en celular miden al menos 44 px.
- Las cifras que ve el usuario salen de los datos reales e indican a qué corresponden. En diseños de propuesta, las cifras de ejemplo van rotuladas como tales.

## Recomendado

- Pedir la revisión `review-ui-ux` antes de dar por terminado cualquier cambio visible.
- Registrar cada inconsistencia de identidad encontrada en `docs/design/brand-identity.md`, sin corregirla por iniciativa propia.
