---
paths:
  - "**/*.js"
  - "**/*.css"
  - "**/*.html"
---
# Reglas de frontend

## Obligatorio

- `references/**` es de solo lectura: no edites los originales. Trabaja sobre una copia en el directorio de trabajo acordado en el plan.
- Escapa todo dato interpolado en `innerHTML` con `esc()`. Nunca uses `eval` ni `new Function`.
- Usa los tokens de `:root` (`--vino`, `--rojo`, `--ink`, `--line`…) y no colores literales nuevos. Si falta un token, propónlo en `docs/design/design-system.md`.
- Usa los prefijos CSS del módulo (`u-`, `fr-`, `pf-`…) y la regla `[hidden]{display:none!important}` cuando un componente use `display:grid` o `flex`.
- Los nombres de espacios, servicios, programas y dependencias se leen del catálogo; nunca se escriben a mano en la interfaz.
- Los textos visibles van en español de Colombia, con tildes, y los botones con verbos que digan la acción.
- Los diálogos usan `<dialog>` con `aria-labelledby` y devuelven el foco al cerrarse.
- Los scripts externos solo vienen de CDN con versión exacta. Ninguna dependencia nueva sin anotarla en `docs/engineering/security.md`.
- Comprueba en 390 px de ancho que la página no tenga desplazamiento horizontal.

## Recomendado

- Reutilizar componentes existentes (`docs/design/component-inventory.md`) antes de crear uno nuevo.
- Mantener las funciones de render idempotentes y basadas en una firma (`dataset.sig`) para no repintar sin cambios.
