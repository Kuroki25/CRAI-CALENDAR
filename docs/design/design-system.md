# Sistema de diseño (tokens)

> Responsabilidad: valores de diseño **extraídos del código implementado**. Archivos: `references/original-prototype/prototipo-unificado/css/estilos.css` (base) y `css/unificado.css` (flujo unificado). Las diferencias con el documento de contexto se marcan con ⚠ y su decisión está pendiente. Los componentes están en [component-inventory.md](component-inventory.md).

## Tokens de color

Definidos en `:root` de `estilos.css` (modo claro).

| Token | Claro | Oscuro (`prefers-color-scheme: dark` o `[data-theme=dark]`) | Uso |
|---|---|---|---|
| `--vino` | `#7B1C34` | `#C9506F` | Marca, botón principal, navegación activa, títulos del hero |
| `--vino-2` | `#5C1426` | `#A73C58` | Hover y presionado |
| `--vino-soft` | `#F6E9EC` | `#3A1E27` | Fondos suaves, chips, bloque dinámico de perfil |
| `--rojo` | `#D50032` | `#FF4D6A` | Solo la acción clave «Reservar espacio» y el foco visible ⚠ decisión con #FF051E (Q-003) |
| `--bg` | `#FFFFFF` | `#151113` | Fondo |
| `--surf` / `--surf-2` | `#F6F4F5` / `#ECE8EA` | `#1F191C` / `#2A2226` | Superficies, encabezados de tabla, barra lateral |
| `--line` | `#E0DADD` | `#3A3035` | Bordes ⚠ el documento de contexto dice #E7E1E3 |
| `--ink` | `#241E21` | `#F3EDF0` | Texto ⚠ el documento de contexto dice #1F1A1C |
| `--muted` | `#6B6368` | `#B7ACB2` | Texto secundario |
| `--on-vino` | `#FFFFFF` | `#FFFFFF` | Texto sobre vinotinto |

El modo oscuro está **implementado en el CSS** pero no se menciona en el documento de contexto ni se ha revisado con el CRAI (UNKNOWN si se desea).

### Colores semánticos de disponibilidad

| Token | Valor | Estado | Representación en grilla |
|---|---|---|---|
| `--ok` | `#2E9E5B` | Disponible | Celda al 22 % sobre fondo; texto `--okink #1E7A4C` |
| `--pend` | `#E2B227` | Pendiente de aprobación | Celda sólida |
| `--res` | `#E57A35` | Reservado | Celda sólida |
| `--blk` | `#C9333F` | Bloqueado | Celda sólida |
| `--mnt` | `#A29CA0` | Mantenimiento | Celda sólida |
| `--na` | `#F4DFE2` | No disponible (fuera de horario) | Rayado diagonal |
| `--past` | `#EFEDEE` | Hora pasada | Gris plano |

En resultados unificados los estados se agrupan en tres clases: `ok` (Disponible), `occ` (Ocupado o Pendiente) y `nop` (Mantenimiento, Bloqueado, Fuera de servicio, Fuera de horario). Los textos están en `EST_TXT` de `unificado.js`. El estado siempre va acompañado de texto.

Botón de continuar o confirmar evaluaciones: verde `#1E7A4C` (hover `#17633D`) con texto blanco (PDR-016).

## Tipografía

- Familia: `--font: "Hanken Grotesk", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`. Se carga desde Google Fonts con pesos 400, 500, 600, 700 y 800.
- Cuerpo: `400 15px/1.5`.
- Títulos:

| Elemento | Tamaño | Peso | Espaciado |
|---|---|---|---|
| Título del hero (inicio unificado) | `clamp(32px, 4.4vw, 54px)`, altura de línea 1.02 | 800 | −0.025em |
| H1 de páginas internas | 30px (página), 24px (administración) | 700 | −0.015em |
| Títulos de sección | 17–22px | 700–800 | — |
| Etiquetas de campo | 13px | 600 (`label.f`) o 700 (`.pf-l`) | — |
| Ayudas y metadatos | 12–13.5px | 400–600 | — |

Tamaños más usados en CSS: 13px, 14px, 12.5px, 13.5px, 12px, 15px. Las cifras usan `font-variant-numeric: tabular-nums` en indicadores.

## Espaciado

No hay escala de espaciado como tokens: los valores están escritos directamente en el CSS (deuda TD-007).

- `gap` más usados: 8, 6, 10, 12, 4, 14, 16px.
- Contenedor: `.wrap { max-width: 1320px; padding: 0 20px }`.
- Página: `padding: 28px 0 60px`.

## Radios

- `--radius: 10px` (base).
- `--r-l: 16px` (tarjetas grandes, hero).
- Píldora `999px` para chips, botones de acción y navegación.
- Usados también: 12px y 14px (tarjetas y paneles) y 8px (botones, campos).

## Sombras

| Token | Valor (claro) | Uso |
|---|---|---|
| `--sh-1` | `0 1px 2px rgba(92,20,38,.06), 0 2px 8px rgba(92,20,38,.05)` | Tarjetas |
| `--sh-2` | `0 1px 2px rgba(92,20,38,.06), 0 14px 36px rgba(92,20,38,.10)` | Hero, buscador, barra de selección |
| Foco de campo | `0 0 0 3px color-mix(in srgb, var(--vino) 18%, transparent)` | Campos con foco |
| Acción roja | `0 6px 16px color-mix(in srgb, var(--rojo) 28%, transparent)` | «Reservar espacio» |

## Breakpoints

| Ancho | Efecto principal |
|---|---|
| ≤ 1100, 980, 900px | La rejilla del inicio pasa a menos columnas; `.layout` y `.admin` pasan a una columna; la barra lateral de administración se vuelve horizontal |
| ≤ 860, 820, 760, 720px | Filas de tipo compactas; buscador en 2 columnas |
| ≤ 640, 620, 600, 560px | Una columna; bloque de perfil en una columna; matrices Likert como tarjetas |
| ≤ 500px | Gráficos en una columna |

Son 16 cortes distintos sin tokens (TD-007). El documento de contexto define el objetivo como computador 1200–1280, tableta 2 columnas y celular 390px con 1 columna y márgenes de 16px.

## Iconografía

SVG de línea en línea (sin librería), en `viewBox 0 0 24 24`, trazo 1.6–2px con puntas redondeadas y `currentColor`.

| Conjunto | Archivo | Íconos |
|---|---|---|
| Características | `ICON` en `base.js` | wifi, pc, tv, enchufe, hdmi, av, accesible, grupo, sala, puesto, equipo, evento |
| Flujo unificado | `UI` en `unificado.js` | calendario, reloj, personas, tipo, filtro, buscar, chevrons, ok, x, info, alerta, lista, grilla, piso… |
| Evaluación y encuestas | `P` en `fin-reserva.js` | estrella, campana, salida, pin, formulario, semestre… |

Hay tres conjuntos separados (TD-008).

## Movimiento

- Aparición `uup`: 0.28s, desplazamiento de 6px.
- Entrada del panel lateral `slin`: 0.18s.
- Modal de recomendaciones `urecin`: 0.22s.
- Pulso del aviso `upulse`.
- Transiciones de 0.15–0.2s.

Todo está envuelto en `@media (prefers-reduced-motion: no-preference)` (IMPLEMENTED).

## Elementos fijos

- `[hidden] { display: none !important }`, necesario para que `hidden` gane sobre `display: grid`.
- Foco global: `:focus-visible { outline: 3px solid var(--rojo); outline-offset: 2px }`. El documento de contexto habla de «anillo vinotinto»; el código usa **rojo** ⚠.

## Calendario CRAI (prototipo integrado local)

> Fuente: `CRAI-App-Local/calendario/index.html:12-34` (inventario del 2026-12-12). El Calendario CRAI es la
> segunda aplicación del prototipo integrado (specs 026 a 028; [../architecture/integrated-prototype.md](../architecture/integrated-prototype.md)).
> **Tiene su propio sistema visual**, distinto del de Reserva: la unificación está pendiente (Q-069).

### Tokens de color

| Token | Claro | Oscuro (`[data-theme=dark]` o `prefers-color-scheme`) | Uso |
|---|---|---|---|
| `--rojo` / `--brand` | `#FF051E` | `#FF051E` | Rojo del logotipo (en Reserva es `#D50032`, Q-003) |
| `--granate` / `--primary` | `#AC0B32` | `--primary: #FF051E` | Botón principal |
| `--vino` / `--primary-hover` / `--heading` | `#8A1428` | hover `#FF4503`, títulos `#FF836C` | Hover y títulos (en Reserva el vino es `#7B1C34`) |
| `--salmon` | `#FF836C` | — | Acento, botón de Outlook |
| `--crema` / `--bg` | `#FBF5EC` | `#1B0C0F` | Fondo |
| `--surface` / `--surface-2` | `#FFFFFF` / `#F5ECDF` | `#26131A` / `#321B21` | Superficies |
| `--text` | `#231F20` | `#FBF5EC` | Texto |
| `--muted` | `#6B5B5D` | `#CDB9B3` | Texto secundario |
| `--line` | `#E9DDCD` | `#45282E` | Bordes |
| `--ok` / `--warn` | `#00805F` / `#B45F00` | `#00C6A1` / `#FFB166` | Estados |
| `--on-primary` | `#FFFFFF` | — | Texto sobre el color principal |

Estados de reunión (`.est`): confirmada `#E0EEE6`/`#00573F`, cancelada `#FFE3DE`/`#8A1428`, realizada
`#C4D3EE`/`#1B3A6B`, inasistencia `#FFE9C9`/`#7A4300`. Colores de calendarios (`CALS`): `#009AE6`, `#8A1428`,
`#9B4CD7`, `#FF4503`, `#00C6A1`, `#FE9800`, `#FF74C4`.

### Tipografía, radios, sombras y cortes

- **Fuente:** `--font: "DM Sans", Arial, Helvetica, sans-serif` (Google Fonts). Cuerpo 15px/1.5; `h1` 30px/700 (24px en ≤ 900px); `h2` 19px; `h3` 16px.
- **Radios:** `--u: 22px` (tarjetas), `--u-s: 12px`; botones 10px (`.mini` 8px); píldoras 999px.
- **Sombras:** modal `0 20px 60px rgba(35,31,32,.25)`; popover `0 12px 40px rgba(35,31,32,.18)`; velo `rgba(35,31,32,.45)`.
- **Cortes:** 1080, 1000, 900 (el menú lateral pasa a cajón), 700 y 600px. Respeta `prefers-reduced-motion`.
- **Cuadrícula de calendario:** 7:00 a 20:00 (`H0`, `H1`), 48 px por hora (`HPX`).
- **Componentes y prefijos:** `.btn` (`.pri`, `.peli`, `.mini`, `.peligro`), `.icon-btn`, `.seg`, `.i`, `label.f`, `.panel`, `.kpi`, `.est`, `.tag`, `.chip`, `.vacio`, `.velo > .modal`, `.toast`, `.popover`, `.av`/`.av-ini`. Prefijos: `cp-`, `aj-`, `pp-`, `mod-`, `cond-`, `regla-`, `ocup-`, `cap-`, `enc-`, `sd-`, `au-`, `ins-`, `banner-`, `marca-`, `ubic-`, `tour-`, `nav-`.

### Diferencias con Reserva

| Aspecto | Reserva | Calendario CRAI |
|---|---|---|
| Fuente | Hanken Grotesk | DM Sans |
| Rojo | `#D50032` | `#FF051E` |
| Vino de marca | `#7B1C34` | `#8A1428` (con granate `#AC0B32` como principal) |
| Fondo | Blanco `#FFFFFF` | Crema `#FBF5EC` |
| Radio de tarjeta | 10 a 16px | 22px |

La fusión **no** unifica estos valores: cada aplicación conserva su interfaz (026/FR-002). Lo que la fusión añade
usa los tokens de la aplicación donde se pinta: `fus-*` en Reserva con `--vino`, `--surf`, `--line`…; en el
Calendario con `--primary`, `--surface`… Decidir un sistema común es Q-069.

## Componentes añadidos por la fusión (Reserva)

Estilos en `CRAI-App-Local/fusion/fusion.css`, solo con variables de Reserva, de modo que el modo oscuro sale de ellas.

| Prefijo | Componente | Spec |
|---|---|---|
| `fus-card`, `fus-foto`, `fus-ini`, `fus-filtros`, `fus-h2`, `fus-grid`, `fus-nota` | Asesorías: tarjeta de persona con foto o iniciales, filtros, títulos | 026, 027 |
| `fus-act-*` | Calendario de actividades: barra (`-barra`, `-seg`), cuadrícula (`-cab`, `-col`, `-bloque`, `-ahora`), agenda (`-agenda`, `-item`), estados (`-estado`, `-err`, `-spin`, `-vacio`), modal (`-dlg`) | 028 |
| `fus-av`, `fus-profs`, `fus-prof` | Avatares en listas de administración del Calendario | 028 |

Reglas que aplican a todo lo añadido:

- Foco visible `outline: 3px solid var(--vino)` (en Reserva base es `var(--rojo)`; ver «Elementos fijos»).
- En oscuro, el texto blanco sobre `--vino` (`#C9506F`) da 4,3:1: para botones activos se usa `--vino-2`, y el círculo de «hoy» sobre `--rojo` lleva texto oscuro (`#151113`). Ambos ≥ 4,5:1 (028/AC-012).
- Una sola preferencia de tema para portada, Reserva, Calendario y pantalla del equipo (026/FR-011, FR-012).
