# 028 · Plan

## Enfoque

Igual que 026 y 027: todo desde `CRAI-App-Local/fusion/`, envolviendo funciones (ADR-005). Reserva no lee
las actividades por su cuenta: las pide al puente de solo lectura (`CRAI_PUENTE.actividades`), que aplica
la **misma regla** que la agenda pública del Calendario. Así hay una sola fuente y una sola regla de
visibilidad (FR-006).

## Piezas

| Archivo | Cambio | FR |
|---|---|---|
| `fusion/puente.js` | `actividades(desde, hasta, {base})`: capacitaciones publicadas y eventos públicos (con repetición diaria/semanal), sin notas, participantes, enlaces ni inscritos; conteo de cupos con `inscrito`/`asistio` | FR-006, NFR-001 |
| `fusion/actividades-reserva.js` (nuevo) | `CRAI_ACTIVIDADES.montar(el, filtros)` y `.filtrar(f)`: cuadrícula semana/día, columnas para solapes, agenda, modal, estados, teclado, evento `storage`, reloj de 60 s | FR-001…FR-011 |
| `fusion/fusion-reserva.js` | Sustituye la sección de huérfanos por `<section id="fus-act">` y propaga los filtros | FR-001, FR-007 |
| `fusion/fusion.css` | Estilos `fus-act-*` con tokens de Reserva; ajustes de contraste en oscuro; avatares `fus-av`, `fus-prof` | FR-010, FR-013 |
| `fusion/ruta-temprana-calendario.js` (nuevo) | Traduce `#inscripciones-<id>` antes de que arranque el Calendario | FR-008 |
| `fusion/fusion-calendario.js` | Siembra v6 (áreas retiradas a inactivas); `fotosAdmin()`; ruta `#inscripciones-<id>`; filtro de borradores en `eventosPublicos` | FR-008, FR-012, FR-013 |
| `fusion/acceso-calendario.js` | `envolverInscripcion()`: confirmar exige sesión | FR-008 |
| `fusion/datos-crai.js` | `versionSemilla: 6`, dos áreas, `areasRetiradas` | FR-012 |

## Orden de carga

`ruta-temprana-calendario.js` es la **primera** etiqueta del Calendario (ADR-015). En Reserva,
`actividades-reserva.js` va después de `fusion-reserva.js`.

## Riesgos

- El Calendario tiene un solo archivo de 4.700 líneas; las envolturas dependen de nombres globales (`leerHash`, `eventosPublicos`, `inscribir`, `avatarHTML`). Si cambian, las pruebas A, F y la de actividades fallan (TD-003).
- Visibilidad e inscripción se deciden en el cliente: SEC-15.
