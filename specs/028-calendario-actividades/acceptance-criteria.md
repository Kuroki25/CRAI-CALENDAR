# 028 · Criterios de aceptación

Verificados el **2026-12-11** sobre `CRAI-App-Local/` servida por HTTP (`127.0.0.1:8777`), Chromium vía
Playwright 1.62.1, escritorio 1366 × 900 y celular 390 × 844. Entre paréntesis, la prueba de
[evidence/probar_actividades.js](evidence/probar_actividades.js).

| ID | FR | Criterio | Estado |
|---|---|---|---|
| AC-001 | FR-001 | **Dado** Asesorías, **entonces** no aparece «Servicios que atiende el área» y en su lugar está «Calendario de actividades»; las 14 tarjetas y los 4 filtros siguen | `VERIFIED (prototipo local)` (V1, V9) |
| AC-002 | FR-002 | **Dado** una actividad de 10:00 a 12:00 con el tramo desde las 6:00, **entonces** su bloque está a 192 px y mide 94 px (48 px por hora) | `VERIFIED (prototipo local)` (V2a, V2b) |
| AC-003 | FR-003 | **Dado** tres actividades que se cruzan, **entonces** ningún par de bloques se superpone | `VERIFIED (prototipo local)` (V5) |
| AC-004 | FR-004 | **Dado** la entrada, **entonces** se ve la semana lunes–domingo que contiene hoy, con hoy destacado; ‹ › mueven 7 días (1 en vista Día) y «Hoy» vuelve | `VERIFIED (prototipo local)` (V3a–V3f) |
| AC-005 | FR-005 | **Dado** un día sin actividades, **entonces** dice exactamente «No hay actividades programadas para este día»; con actividades, las lista en orden con sus datos | `VERIFIED (prototipo local)` (V4a–V4d) |
| AC-006 | FR-006 | **Dado** un cambio guardado por la administración en otra pestaña, **entonces** se ve sin recargar | `VERIFIED (prototipo local)` (V7a, V7b) |
| AC-007 | FR-006, NFR-001 | **Dado** un borrador, una cancelada y un evento privado, **entonces** no aparecen ni en Reserva ni en la agenda pública del Calendario | `VERIFIED (prototipo local)` (V2c, P-1) |
| AC-008 | FR-008, NFR-001 | **Dado** el detalle, **entonces** muestra descripción, horario, responsable con foto, modalidad y lugar y cupos, pero no quién se inscribió ni notas internas | `VERIFIED (prototipo local)` (V6a–V6e) |
| AC-009 | FR-008 | **Dado** «Inscribirme» sin sesión, **cuando** se confirma, **entonces** pide ingresar y vuelve al formulario con los datos de la cuenta; al confirmar queda «Tu cupo está confirmado» | `VERIFIED (prototipo local)` (V6f–V6i) |
| AC-010 | FR-007 | **Dado** el filtro de área o de funcionario, **entonces** solo quedan sus actividades; con «Tipo de servicio» aparece la nota de que no aplica | `VERIFIED (prototipo local)` (V8b–V8d) |
| AC-011 | FR-010 | **Dado** un error de lectura, **entonces** aparece el mensaje con «Reintentar», luego «Cargando actividades…» y después la lista | `VERIFIED (prototipo local)` (V8e) |
| AC-012 | FR-010 | **Entonces** texto de bloques, agenda, selector y círculo de hoy ≥ 4,5:1 en claro y oscuro; flechas cambian de día con foco visible | `VERIFIED (prototipo local)` (V8a, V8f) |
| AC-013 | FR-010 | **Dado** 390 px, **entonces** abre en vista Día, una columna y sin desplazamiento horizontal | `VERIFIED (prototipo local)` (V8g) |
| AC-014 | FR-012 | **Dado** datos guardados con la siembra v5 y cuatro áreas, **entonces** quedan dos activas y tres inactivas, sin borrarse | `VERIFIED (prototipo local)` (A-1…A-3) |
| AC-015 | FR-013 | **Entonces** los 14 integrantes de «Mi calendario» y los profesionales de «Áreas y profesionales» muestran su foto | `VERIFIED (prototipo local)` (F-1, F-2) |
