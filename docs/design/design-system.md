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
