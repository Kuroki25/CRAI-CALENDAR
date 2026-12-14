# 028 · Casos de prueba

**Entorno:** `CRAI-App-Local/` servida con `python -m http.server 8777 --bind 127.0.0.1`, Chromium vía
Playwright 1.62.1. **Datos:** ficticios, rotulados «[PRUEBA]», creados con `store.set` del Calendario
(la misma capa que usa su administración) en un contexto aislado del navegador. Los datos locales reales
no traen actividades programadas.

**Cómo reejecutarlos:** `PW=<ruta a playwright> node evidence/probar_actividades.js`

| ID | AC | Caso | Resultado esperado |
|---|---|---|---|
| TC-001 | AC-001 | Abrir `reserva/index.html#asesorias` | Título «Calendario de actividades»; sin tarjetas de servicio; 14 personas |
| TC-002 | AC-002 | Capacitación 10:00–12:00 hoy y otra a las 6:00 | Bloque a 192 px, alto 94 px |
| TC-003 | AC-003 | Tres capacitaciones 10:00–12:00, 10:30–11:30, 11:00–13:00 | 0 cruces entre rectángulos |
| TC-004 | AC-004 | Pulsar ›, ‹ ‹, «Hoy», «Día», › | Rangos de +7, −7, semana actual, día de hoy, mañana |
| TC-005 | AC-005 | Seleccionar un día sin actividades | Texto vacío exacto |
| TC-006 | AC-006 | Cambiar título y lugar desde la pestaña del Calendario | La agenda de Reserva lo muestra sin recargar |
| TC-007 | AC-007 | Crear borrador, cancelada y evento en calendario privado | Ninguno visible |
| TC-008 | AC-008 | Abrir el detalle de una capacitación con una inscripción ficticia | Datos completos, «Queda 1 cupo de 2», sin el nombre inscrito |
| TC-009 | AC-009 | «Inscribirme» → confirmar sin sesión → ingresar con la cuenta de demostración de estudiante | Vuelve a `#inscripciones-<id>`; «Tu cupo está confirmado» |
| TC-010 | AC-010 | Filtrar «Servicio de investigación», luego un funcionario, luego un tipo de servicio | 1 actividad, 1 actividad, nota de que no aplica |
| TC-011 | AC-011 | Forzar error en el puente y pulsar «Reintentar» | Alerta → carga → lista |
| TC-012 | AC-012 | Medir contraste en claro y oscuro; flecha derecha en un encabezado | ≥ 4,5:1; día siguiente enfocado |
| TC-013 | AC-013 | Abrir a 390 × 844 | Vista Día, exceso horizontal 0 px |
| TC-014 | AC-014 | Guardar datos con siembra v5 y cuatro áreas, recargar | Dos activas; tres `activo:false` |
| TC-015 | AC-015 | Abrir `#calendario` y `#enrutamiento` → «Áreas y profesionales» | 14 fotos; fotos de los profesionales |
