# 029 · Casos de prueba

**Entorno:** `CRAI-App-Local/` servida en `127.0.0.1:8777`, Chromium. **Datos:** ficticios, creados con `store.set`.

| ID | AC | Caso | Resultado esperado | Script |
|---|---|---|---|---|
| TC-001 | AC-001 | Abrir `#reservar-de-cero-a-codigo` y `#p-irlendi` | Página pública del servicio y de la persona | `026/evidence/probar_fusion.js`, `027/evidence/probar_a.js` |
| TC-002 | AC-002 | Reservar una asesoría con la cuenta de demostración de estudiante | Reunión `confirmada`; horario fuera de la lista | `026/evidence/probar_fusion.js` |
| TC-003 | AC-003 | Reprogramar una reunión | Nueva reunión; anterior `cancelada` | Pendiente |
| TC-004 | AC-004 | Inscribir hasta agotar cupo con lista de espera activa | Última en `espera` | Parcial: `028/evidence/probar_actividades.js` |
| TC-005 | AC-005 | Crear borrador, cancelada y evento privado | No aparecen en `#calendario-publico` | `028/evidence/probar_actividades.js` |
| TC-006 | AC-006 | Enviar `#solicitar` que cumpla una regla | `asignada` al profesional de la regla | Pendiente |
| TC-007 | AC-007 | Responder una encuesta y un sondeo; disparar una tarea automática | Respuestas guardadas; ejecución en `autoEjecuciones` | Pendiente |
| TC-008 | AC-008 | Oscuro en el Calendario, abrir Reserva | Reserva en oscuro | `026/evidence/probar_tema.js` |
