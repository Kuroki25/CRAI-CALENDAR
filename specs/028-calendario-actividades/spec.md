# 028 · Calendario de actividades en Asesorías, dos áreas y fotos en administración

| | |
|---|---|
| **Estado de la spec** | `PENDING`: falta la aprobación del equipo |
| **Implementación** | Sí, en `CRAI-App-Local` (local, fuera de este repositorio) |
| **Verificación** | `VERIFIED` (prototipo local, 2026-12-11): 41 pruebas nuevas y 198 en total en 10 suites. Ver [Evidencia](#evidencia) |
| **Fuente** | Mensaje del equipo del 2026-12-11: «también en la parte administrativa deben ir las fotos», «los nombres de los servicios son Servicio de investigación, Servicios para el aprendizaje» y el encargo «Calendario de actividades». Decisión: «Solo esas dos áreas» |
| **Depende de** | 026, 027, ADR-005 |

## Requisitos

| Id | Requisito |
|---|---|
| FR-001 | En Reserva → Asesorías, la sección «Servicios que atiende el área» (tarjetas con «Elegir fecha») se reemplaza, en el mismo lugar, por **«Calendario de actividades»**. El resto de Asesorías no cambia. |
| FR-002 | La vista semanal va de lunes a domingo, con el día y la fecha en cada encabezado, las horas a la izquierda, el día actual destacado, la línea de la hora actual solo en hoy y bloques ubicados por inicio y fin. |
| FR-003 | Las actividades simultáneas se reparten en columnas y ninguna tapa a otra. |
| FR-004 | Hay botones «Hoy», ‹ ›, el rango visible y el selector Semana/Día. Al entrar se ve la semana actual y la agenda de hoy; al seleccionar un día, la agenda cambia. |
| FR-005 | La agenda del día muestra la hora de inicio y de fin, el nombre, el área o calendario, el responsable con su foto, la modalidad y el lugar. Si no hay nada: «No hay actividades programadas para este día». |
| FR-006 | La fuente es la misma de la agenda pública del Calendario: capacitaciones `publicada` y eventos de calendarios públicos. Se lee del almacenamiento del Calendario, sin listas duplicadas. Un servicio no se convierte en evento y no se inventa nada. |
| FR-007 | Se respetan los filtros de área y de funcionario y el buscador. El de «Tipo de servicio» no aplica y la página lo dice. |
| FR-008 | El detalle (modal) muestra la descripción, fecha y horario, área, responsable con foto, modalidad y lugar, a quién va dirigida y los cupos. La acción **Inscribirme** abre el formulario de inscripción existente (`#inscripciones-<id>`), que pide la sesión al confirmar. |
| FR-009 | Todo se calcula en America/Bogota y en español, sin fechas fijas. |
| FR-010 | Responsive: semana en escritorio, día en móvil (≤ 720 px). Se puede usar con teclado (flechas entre días, foco visible), con contraste AA en ambos temas y estados de carga, error con «Reintentar» y vacío. |
| FR-011 | El rango horario es el configurado en Reserva (`aperturaMin`–`cierreMin`) y se amplía si hay actividades fuera de él. |
| FR-012 | Las áreas son dos: «Servicios para el aprendizaje» (`area-servicio-usuario`) y «Servicio de investigación» (`area-servicio-investigacion`). Las anteriores pasan a `activo:false`, sin borrarse (siembra v6). |
| FR-013 | Las fotos aparecen en las listas de administración del Calendario: el panel de integrantes de «Mi calendario» y «Áreas y profesionales». |
| NFR-001 | No se muestran datos de asistentes (solo el conteo de cupos), ni notas, participantes o enlaces de eventos. No se puede editar ni mover nada desde Reserva. |

## Decisiones

- **Corrección de la agenda pública.** Esta agenda (`eventosPublicos`) incluía capacitaciones en **borrador**. Se corrigió envolviendo la función desde `fusion/`, lo que también protege al calendario de actividades.
- **Ruta temprana.** El Calendario lee el hash de forma síncrona al arrancar, y si no reconoce la ruta manda al asistente. Por eso `fusion/ruta-temprana-calendario.js` se carga **antes** del Calendario. Es la única etiqueta que va al principio y no al final (ADR-005).
- **Facilitador escrito a mano.** Si el nombre coincide exactamente con alguien del directorio, se trata como esa persona: se muestra su foto y aplica el filtro por funcionario.

## Evidencia

- `evidence/probar_actividades.js`: 41/41 (V1–V9 del encargo, A-1…A-3 áreas, F-1/F-2 fotos, P-1 agenda pública). Crea datos de prueba rotulados «[PRUEBA]» en un navegador aislado de Playwright.
- Regresión: `fusion` 19/19, `a` 24/24, `f` 15/15, `b` 14/14, `bc` 13/13, `cde` 33/33, `g` 18/18, `tema` 12/12, `tema_reserva` 9/9. Se cambiaron tres pruebas de 027 que comprobaban el modelo anterior (cuatro áreas, siembra v5 y las tarjetas de servicio retiradas por FR-001).
- Se revisaron a ojo las capturas a 1366 px (claro y oscuro), a 390 px y de las dos listas de administración.

## Pendiente

- Q-068: el área de Adriana Córdoba, Hugo Alberto Gallo, Irlendy Ruiz, Leidy Yuliana Galeano, Marlyn Adriana Perdomo y Nayive Lasso, y la del servicio BREAK cultural.
- Con tres actividades a la misma hora, el bloque de la vista semanal es angosto (~55 px a 1366 px): el título se corta y completo se ve al pasar el cursor, en el detalle y en la agenda.
