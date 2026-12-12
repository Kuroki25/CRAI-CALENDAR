# 024 · Plan

## Enfoque

Copiar, no reescribir. El prototipo ya es un sitio estático: no necesita compilación,
empaquetado ni framework. El trabajo consiste en ponerlo donde un servidor estático pueda
servirlo, resolver lo que solo fallaba fuera del entorno de artefactos y poner un control
antes de publicar.

Por eso el código nuevo cabe en un archivo. Todo lo demás es copia verificada con `cmp`.

## Componentes

| Pieza | Qué es | Por qué así |
|---|---|---|
| `app/css`, `app/js`, `app/img`, `app/index.html` | Copia idéntica de `prototipo-unificado/` | `references/` es de solo lectura (`.claude/rules/frontend.md`). La igualdad se comprueba con `cmp`, no se supone |
| `app/plataforma.html` | Segundo punto de entrada, modo plataforma | Reutiliza los mismos `css/`, `js/` e `img/`: una sola copia de los recursos, dos modos, claves de almacenamiento distintas (BR-045) |
| `app/js/pages-adaptacion.js` | Único archivo nuevo de aplicación | Se carga al final y extiende por envoltura (ADR-005). No toca la base ni pinta interfaz |
| `app/verificar-publicacion.sh` | Control previo | GitHub Pages es público; SEC-06 y SEC-09 están abiertos |
| `app/MANIFIESTO.txt` | Lista de lo que se publica | Obliga a declarar cada archivo nuevo a propósito |
| `.github/workflows/pages.yml` | Publicación | `path: app` deja fuera `docs/`, `specs/` y `references/` |

## Por qué `prototipo-unificado` y no `plataforma`

`prototipo-unificado/js/modulos.js` tiene 166 líneas más e incluye `demoGenerar`. Sin él,
el catálogo carga pero no hay reservas ni ocupación: la cuadrícula se ve vacía y los
estados «reservado», «pendiente» y «bloqueado» no aparecen nunca. Para una prueba en vivo
eso vacía de contenido justo lo que se quiere mostrar. Verificado: genera 761 documentos.

El modo plataforma queda disponible en `plataforma.html` para quien quiera ver el catálogo
real sin datos ficticios.

## Decisiones tomadas en este cambio

1. **Dependencias externas por CDN, sin cambios.** `.claude/rules/frontend.md` lo admite
   con versión exacta, y es lo que ya hacía el prototipo (ADR-007). Añadir SRI exige los
   hashes reales de cada archivo; inventarlos rompería la página, así que no se tocó.
   Empaquetarlas en local es Q-049. Sí se verificó qué pasa sin ellas (NFR-003).
2. **Rótulo del entorno local por modo** (FR-009). Publicar una URL donde el catálogo real
   se rotula «Datos de ejemplo» afirma algo falso. Se corrigió y se registró Q-058 para que
   el CRAI confirme el texto.
3. **Enlaces de adjuntos** (FR-008). Era un defecto ya registrado (TD-016) que fuera del
   entorno de artefactos impide abrir cualquier adjunto. Se resolvió en la capa del runtime.
4. **No se tocó nada más.** Ni una regla de CSS, ni una plantilla, ni un texto de interfaz.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Publicar datos personales en una URL pública (SEC-06, SEC-09, Q-019) | `verificar-publicacion.sh` bloquea la publicación; `app/` se verificó limpia |
| Que se confunda el prototipo con producción | Franja «PROTOTIPO» visible, rótulo por modo, límites en `app/README.md` y en ADR-013 |
| Que publicar se lea como decidir el stack | ADR-013 lo dice explícitamente; ADR-006 sigue `PENDING` |
| Que el repositorio quede desalineado con el ZIP del 2026-12-07 | Q-059; la diferencia está escrita en el supuesto A2 |
| Dependencia de un Playwright externo para reejecutar las pruebas | Temporal; se absorbe en la spec 022 (TD-011) |

## Lo que falta para cerrar la spec

- Aprobación del CRAI para que el prototipo tenga URL pública (y con ello ADR-013).
- Ejecutar TC-028, TC-029 y TC-030 contra la URL real.
- Resolver Q-058 (texto del rótulo) y Q-059 (los 17 módulos ausentes).
