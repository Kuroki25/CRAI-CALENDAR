# Pautas de UX, contenido y accesibilidad

> Responsabilidad: principios de experiencia, voz, vocabulario, accesibilidad y adaptabilidad, y problemas de usabilidad conocidos. Los recorridos y la navegación están en [user-flows.md](user-flows.md); los tokens, en [design-system.md](design-system.md).

## Principios de experiencia

Todos son `APPROVED` (fuentes: `00-contexto` §5 y spec S05 §4–10).

1. **Dos pasos para reservar.** Primero qué y cuándo, luego cuál. Nada de formularios largos antes de ver la disponibilidad.
2. **Una sola forma de buscar.** El buscador del inicio, el menú «Reservar espacio» y los accesos por piso llevan al mismo flujo con el mismo estado (PDR-021).
3. **El sistema hace las cuentas, pero no decide en silencio.** Al elegir el tipo se muestran capacidad y duración máxima. Si la consulta no cumple, se **informa y se ofrece el ajuste**; no se recorta sin avisar (S05 §10).
4. **Reglas antes, no después.** Las recomendaciones de uso se aceptan antes de confirmar (BR-021).
5. **Nunca empezar de cero.** El contexto de búsqueda se conserva entre vistas; una solicitud continúa en la misma conversación con su radicado (BR-053); el perfil no se pide dos veces (BR-059).
6. **Privacidad.** Se ve que algo está ocupado, nunca quién lo ocupa (BR-008).
7. **Lo reservable primero.** Lo ocupado, bloqueado o en mantenimiento no tiene el mismo protagonismo que lo disponible (S05 §8).
8. **No crear cambios solo por modernidad.** Cuestionar la duplicidad y la sobrecarga visual (S05 §2).

## Voz y tono

- Se trata al usuario de **tú**, con frases cortas y verbos de acción: «Reserva tu espacio», «Buscar espacios disponibles», «Continuar con la reserva».
- Cercano e institucional, sin jerga técnica ni exceso de signos de exclamación.
- Los botones dicen lo que pasa: «Confirmar reserva», «Enviar evaluación», no «Aceptar» ni «Enviar».
- Los errores dicen qué pasó y cómo seguir. Ejemplos reales del código:
  - «Este espacio se reserva por máximo 1 hora y 30 minutos.»
  - «Ya tienes otra reserva que se cruza con ese horario.»
- Español de Colombia, con tildes y ñ.

## Vocabulario fijo

`APPROVED`, PDR-008.

| Se dice | No se dice |
|---|---|
| Cubículos individuales | Puestos individuales |
| Sala de lectura | Espacios para eventos |
| Zona Gamer/Videojuegos, Zona Audiovisual, Zona de Películas | Otros espacios |
| Computadores | Equipos tecnológicos (como título) |
| Identificación (sin puntos) | Código |
| Administrativo, Invitado | Colaborador, Externo |
| Compromisos de uso / Recomendaciones de uso | Términos y condiciones |
| Encuesta de experiencia del servicio de reserva de espacios | Encuestas abiertas |
| Break Cultural | Extensión cultural |

Los nombres de servicios y espacios se toman **del catálogo**, nunca se escriben a mano en la interfaz.

**Prototipo integrado** (PDR-030, PDR-031, specs 026–028):

| Se dice | No se dice |
|---|---|
| Servicios para el aprendizaje · Servicio de investigación (áreas) | Servicio al usuario, Desarrollo de colecciones, Servicios especiales (retiradas) |
| Asesorías (menú de Reserva) | Citas |
| Calendario de actividades | Servicios que atiende el área |
| Elegir fecha · Ver su agenda completa · Inscribirme | Reservar asesoría |
| Ingresar · Cerrar sesión | Login, Logout |
| Monitoreo de equipos · Finalizar sesión · Reportar fallo | — |
| «No hay actividades programadas para este día» (agenda vacía) | — |
| BREAK cultural (encargo de 027) | ⚠ Choca con «Break Cultural» de PDR-010: Q-067 |

El menú del Calendario CRAI conserva sus textos originales («Mi trabajo», «Administración», «Mis reuniones»,
«Servicios que ofrezco», «Asignación de solicitudes»…), listados en
[../architecture/integrated-prototype.md](../architecture/integrated-prototype.md#calendario-crai-vistas).

## Accesibilidad

Objetivo: WCAG 2.1 AA (`00-contexto` §10).

| Requisito | Estado | Evidencia o nota |
|---|---|---|
| Contraste ≥ 4,5:1 en texto | IMPLEMENTED en los pares principales (vinotinto y blanco). Hubo un caso fallido corregido: texto de «Siguiente» invisible (PDR-016) | No hay auditoría automática (axe o Lighthouse) registrada: PENDING |
| El estado no se comunica solo con color | IMPLEMENTED: texto en chips, `aria-label` en cada celda («Sala…, 10:00 a 10:15, disponible») | `renderGrid`, `EST_TXT` |
| Uso con teclado y foco visible | IMPLEMENTED: `:focus-visible` global; combobox de perfil con flechas, Enter y Esc | Sin prueba manual completa registrada |
| Etiqueta visible en cada campo y error junto al campo | IMPLEMENTED en formularios nuevos (`.pf-*`, encuestas); en la reserva el error se agrupa arriba (`#rerr`) | Parcial |
| Áreas táctiles ≥ 44px en celular | IMPLEMENTED en campos nuevos (46–48px) | Sin auditoría |
| Texto alternativo; decorativas con `alt=""` | IMPLEMENTED (`alt` en hero y fotos de referencia; `alt=""` en miniaturas) | — |
| Reducir movimiento | IMPLEMENTED | `prefers-reduced-motion` |
| Vista equivalente a la grilla para lectores de pantalla y pantallas pequeñas | IMPLEMENTED: vista «Espacios disponibles» (lista) junto a «Horario del día» | Spec 001 |
| Diálogos modales con `aria-labelledby` y foco devuelto al cerrar | IMPLEMENTED en recomendaciones (`#uRec`) y evaluación | — |

## Diseño adaptable

Objetivo de `00-contexto` §4: computador 1200–1280px con 3 columnas, tableta 2 columnas, celular 390px con 1 columna y 16px de margen. La grilla de horas se desplaza dentro de su caja sin mover la página.

Implementado: sin desplazamiento horizontal de la página en el iPhone 13 emulado (t25, t28). La barra «Tu selección» queda fija abajo. Los cortes reales están en [design-system.md](design-system.md#breakpoints).

## Problemas de usabilidad identificados

| # | Problema | Fuente | Estado |
|---|---|---|---|
| U-01 | Resultados con ilustraciones grandes y muchas tarjetas: rechazados por usuarios | S05 §7 | Resuelto con resultados compactos por tipo (spec 001) |
| U-02 | Texto del botón «Siguiente» de la evaluación invisible (texto oscuro sobre vinotinto) | Captura de la usuaria, 2026-12-04 | Resuelto (PDR-016) |
| U-03 | «Programa académico o dependencia» en texto libre o con una lista que no correspondía al tipo de usuario | Capturas, 2026-12-04 | Resuelto (BR-012, BR-059) |
| U-04 | «Recordar mis datos» sobrescribía el perfil completo y borraba facultad o dependencia | Hallazgo al implementar PDR-020 | Resuelto en el envoltorio de `crearReserva` (`perfil-encuesta.js`) |
| U-05 | Rótulo «1 vez al semestre» sin regla que lo cumpla | PDR-017 | Abierto (Q-013) |
| U-06 | «Obligatorio cada vez» frente a «no bloquear nuevas reservas» en la encuesta de reserva | PDR-017 frente a S10 §4 | Abierto (Q-014) |
| U-07 | Horas pasadas ocupando atención en la grilla | S05 §9 | Implementado: la grilla unificada arranca en la hora actual. Validar con usuarios |
| U-08 | En el PDF, el análisis de comentarios ignora los filtros | Verificación del 2026-12-04 | Abierto (Q-017) |

## Validaciones con personas

No hay registro de pruebas de usabilidad con estudiantes ni personal del CRAI (PENDING). La única evidencia de usuarios es la de S05 §7 (rechazo de la propuesta anterior), sin datos del método. Ver [../engineering/testing-strategy.md](../engineering/testing-strategy.md#usabilidad).
