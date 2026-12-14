# Identidad de marca

> Responsabilidad: identidad institucional UAO, identidad del CRAI y su aplicación en CRAI Reserva. Los valores técnicos (tokens) están en [design-system.md](design-system.md); el tono y el vocabulario, en [ux-guidelines.md](ux-guidelines.md).
>
> Origen de cada dato:
> - **[Código]**: extraído del CSS o JS del prototipo.
> - **[Doc]**: documento de contexto del 2026-12-03 (`references/source-documents/00-…`).
> - **[Spec]**: especificaciones de la usuaria.
>
> No existe un manual de marca UAO en las fuentes (Q-018).

## Capas de identidad

| Capa | Qué aporta | Fuente |
|---|---|---|
| UAO (institucional) | Logotipo «uao» en rojo, vinotinto como color principal, rojo UAO para lo destacado, blanco predominante | [Spec] S01 §4; logotipo en `references/brand-assets/logos/` |
| CRAI | Identificación «CRAI · Centro de Recursos para el Aprendizaje y la Investigación» integrada en el mismo logotipo; cierre «CRAI-Biblioteca UAO. Un espacio para aprender, crear y conectar.» | [Doc] §1; logotipo |
| Calendario CRAI (producto, prototipo integrado) | Nombre «Calendario CRAI · Prototipo». Banner con el logotipo, la palabra «Calendario CRAI» y una fotografía institucional de estudiantes; lema «Agenda tu asesoría con el CRAI». Sistema visual propio (DM Sans, crema, granate), ver [design-system.md](design-system.md#calendario-crai-prototipo-integrado-local) | [Código] `CRAI-App-Local/calendario/index.html`; specs 026–028 |
| CRAI Reserva (producto) | Nombre visible en el encabezado: «Reserva de espacios» junto al logo. Concepto «Tu espacio para aprender, crear y compartir». Lema «Encuentra tu espacio. Haz que las ideas sucedan.» | [Código] `unificado/index.html` `.brand-t`; [Doc] §1 |

## Logotipos

| Archivo | Uso | Estado |
|---|---|---|
| `brand-assets/logos/logo-uao-crai-color-original.jpg` (8000 × 1809) | Original recibido: «uao» + «CRAI Centro de Recursos para el Aprendizaje y la Investigación» a color | Original de la usuaria |
| `brand-assets/logos/logo-uao-crai-color-web.png` | Versión optimizada para web, sobre fondo blanco, usada en el encabezado (`img/logo.png`) | IMPLEMENTED |
| `brand-assets/logos/logo-uao-crai-blanco-aplanado.jpg` | Versión «blanca» recibida, **aplanada en blanco** (no utilizable sobre vinotinto) | PENDING: falta el original con transparencia o SVG (Q-018) |

Reglas [Doc §3] [Spec S01 §4, S04 §3]:
- No redibujar, recolorear ni inventar variantes del logotipo.
- Solo sobre fondo blanco hasta tener la versión blanca original.
- Zona de protección: al menos la altura de la «U».
- Tamaño mínimo: 32 px de alto. El encabezado actual usa 42 px [Código `.logo-slot img{height:42px}`].

## Concepto y lenguaje visual

- Vinotinto que manda, rojo reservado para la acción principal, blanco cálido con mucho aire [Doc §3].
- Ilustraciones planas de los espacios reales del CRAI como lenguaje principal de inicio y búsqueda. Fotografías reales en la ficha de cada espacio [Doc §3]. Inventario en `references/README.md`.
- Sin fotos de banco ni planos genéricos [Spec S03 §15, S04 §4].
- Carácter: moderna, cercana, institucional sin ser rígida, clara y accesible [Doc §1].

## Colores de marca

| Rol | Valor en código | Valor documentado [Doc] | Coinciden |
|---|---|---|---|
| Vinotinto (marca) | `--vino: #7B1C34` | #7B1C34 | Sí |
| Vino oscuro (hover, presionado) | `--vino-2: #5C1426` | #5C1426 | Sí |
| Rojo UAO (acción clave) | `--rojo: #D50032` | #D50032 | Sí |
| Rojo del logotipo | — (no usado en interfaz) | #FF051E | Decisión PENDING (Q-003) |
| Rosa suave | `--vino-soft: #F6E9EC` | #F6E9EC | Sí |
| Tinta (texto) | `--ink: #241E21` | #1F1A1C | **No**: inconsistencia |
| Gris de texto secundario | `--muted: #6B6368` | #4A4246 · #6B6166 | **No** |
| Líneas | `--line: #E0DADD` | #E7E1E3 | **No** |
| Fondo | `--bg: #FFFFFF`, `--surf: #F6F4F5` | #FBFAF9 · #F6F1F3 | **No** |
| Disponible | `--ok: #2E9E5B` (celda), `--okink: #1E7A4C` (texto) | Verde #1E7A4C, fondo #EEF7F1 | Parcial |

**Inconsistencias registradas (revisión humana):**
- Los neutros del documento de contexto no coinciden con los del CSS. Fuente de verdad provisional: **el CSS implementado**, porque es lo publicado. Ver [design-system.md](design-system.md#tokens-de-color).
- El documento de contexto define el código de colores del plano interactivo (verde, rojo, amarillo, gris, azul seleccionado, naranja restringido). La grilla usa naranja para «reservado» y rojo para «bloqueado» (spec S01 §7). Son dos códigos distintos para dos vistas; se unificarán cuando exista el plano.

## Fotografías de personas

- El directorio del CRAI entregó (2026-12-10) **14 fotografías** de su personal, recortadas a 320 × 320 px y sin metadatos, en `CRAI-App-Local/calendario/fotos/eq-<nombre>-web.jpg`. Se ven en Asesorías, en el directorio y en las páginas públicas del Calendario (026/FR-009).
- Quien no tiene foto se muestra con sus **iniciales**, nunca con la foto de otra persona.
- El CRAI autorizó publicar los **nombres**; para las fotografías falta la **constancia escrita** de autorización de imagen (Q-062). Por eso **no** se versionan en este repositorio: ni las fotos ni capturas donde aparezcan (`.gitignore`).
- Correos y teléfonos del directorio no se copian al código.

## Dos sistemas visuales

Reserva y el Calendario CRAI usan tipografía y paleta distintas (Hanken Grotesk y vino `#7B1C34` frente a DM Sans,
granate `#AC0B32` y rojo de logotipo `#FF051E`). La fusión conserva ambas (026/FR-002). Detalle en
[design-system.md](design-system.md#diferencias-con-reserva); la decisión de unificarlas es **Q-069**, ligada a Q-003.

## Tipografía

Hanken Grotesk (Google Fonts), pesos 400, 500, 600, 700 y 800, con respaldo `system-ui` [Código `--font`]. Títulos en 800 con espaciado negativo; cifras tabulares [Doc §3].

## Tono de comunicación

Se trata al usuario de tú, con frases cortas y verbos de acción, cercano pero institucional, en español de Colombia con tildes y ñ. Detalle y vocabulario en [ux-guidelines.md](ux-guidelines.md).
