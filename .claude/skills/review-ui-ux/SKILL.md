---
name: review-ui-ux
description: Revisa un cambio visible de CRAI Reserva frente a la identidad UAO y CRAI, el sistema de diseño, las pautas de UX, el vocabulario y la accesibilidad WCAG 2.1 AA, y reporta hallazgos sin rediseñar. Úsala antes de cerrar cualquier cambio de interfaz o al evaluar una propuesta de diseño.
argument-hint: "[pantalla, componente o spec a revisar]"
---
# review-ui-ux

## Cuándo usarla
Cambios de interfaz, propuestas de diseño o reportes de usabilidad del equipo.

## Entradas requeridas
- Qué revisar: ruta, pantalla o spec.
- Capturas o un entorno para abrirla.

## Documentos a consultar
- `docs/design/brand-identity.md`, `design-system.md`, `ux-guidelines.md` y `component-inventory.md`.
- Capturas de referencia en `references/screenshots/estado-actual/`.

## Procedimiento
1. **Identidad:**
   - logo original con zona de protección;
   - tokens (sin colores literales nuevos);
   - rojo solo en la acción clave;
   - Hanken Grotesk;
   - ilustraciones y fotos originales.
2. **UX:**
   - principios (dos pasos, una sola búsqueda, reglas antes, sin ajustes silenciosos, lo disponible primero);
   - vocabulario fijo;
   - mensajes de error útiles.
3. **Accesibilidad:**
   - contraste ≥ 4,5:1;
   - estado no solo por color;
   - teclado y foco;
   - etiquetas;
   - `aria-*` en grilla y modales;
   - 44 px táctiles;
   - `prefers-reduced-motion`;
   - axe-core si hay entorno.
4. **Adaptable:** 390 px sin desplazamiento horizontal; la grilla se desplaza dentro de su caja.
5. **Privacidad:** nada de identidad de terceros en vistas de usuario.
6. Reporta cada hallazgo con severidad (bloqueante, mayor o menor), evidencia (captura o selector) y la regla incumplida.

## Validaciones
Cada hallazgo cita la regla o el documento que lo sustenta. No se proponen cambios por gusto ni por moda.

## Resultado esperado
Lista de hallazgos priorizada. Las inconsistencias de identidad se registran en `brand-identity.md` para que decida una persona.

## Restricciones
No edites código ni diseños. No apruebes: recomienda.
