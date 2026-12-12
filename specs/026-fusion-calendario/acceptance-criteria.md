# 026 · Criterios de aceptación

Verificados sobre `CRAI-App-Local/` servida por HTTP (`127.0.0.1:8777`), Chromium vía Playwright 1.62.1.
Primera verificación el 2026-12-09; reejecutadas el 2026-12-11 tras la siembra v6 (la prueba A3 se ajustó a 028/FR-001,
justificado en [../028-calendario-actividades/spec.md](../028-calendario-actividades/spec.md#evidencia)). Entre
paréntesis, la comprobación de [evidence/README.md](evidence/README.md).

| ID | FR | Criterio | Estado |
|---|---|---|---|
| AC-001 | FR-001 | **Dado** la portada, **entonces** abre las dos aplicaciones y el logotipo carga | `VERIFIED (prototipo local)` (P1) |
| AC-002 | FR-002, NFR-002 | **Dado** Reserva y el Calendario, **entonces** cargan sin errores ni peticiones fallidas y `--vino` sigue en `#7B1C34` | `VERIFIED (prototipo local)` (R1, R2, C1) |
| AC-003 | FR-003, NFR-001 | **Dado** el menú de Reserva, **cuando** se abre Asesorías, **entonces** se ven las personas con sus servicios y «Elegir fecha» lleva a la página del servicio en el Calendario | `VERIFIED (prototipo local)` (R3, A1, A3, B1) |
| AC-004 | FR-009 | **Entonces** las fotos asignadas cargan y quien no tiene foto sale con iniciales | `VERIFIED (prototipo local)` (A2) |
| AC-005 | FR-008, FR-010 | **Dado** el Calendario, **entonces** las personas y servicios de `datos-crai.js` quedan registrados | `VERIFIED (prototipo local)` (C2, C3) |
| AC-006 | FR-007 | **Entonces** desde cada administración hay enlace a la otra | `VERIFIED (prototipo local)` (X1, C4) |
| AC-007 | FR-004, FR-006 | **Dado** una asesoría confirmada, **entonces** se prepara el mensaje para quien la pidió, con servicio, persona, fecha y duración, en estado `en_cola`, y nunca dice «enviado» | `VERIFIED (prototipo local)` (M1–M3) |
| AC-008 | FR-005 | **Entonces** queda en «Constancia de correos» con «Abrir en mi correo» | `VERIFIED (prototipo local)` (C5, M4) |
| AC-009 | FR-011 | **Dado** cualquier página (portada, Reserva, Calendario y sus públicas), **entonces** hay control de tema y al pulsarlo cambia y persiste | `VERIFIED (prototipo local)` (T-pub, T-cambia, T-persiste, F1–F6) |
| AC-010 | FR-012 | **Dado** oscuro en una aplicación, **entonces** la otra abre en oscuro | `VERIFIED (prototipo local)` (T-compartida, T-vuelta) |
| AC-011 | FR-013 | **Entonces** tarjetas y constancia se oscurecen | `VERIFIED (prototipo local)` (T-tarjetas, T-constancia) |
| AC-012 | NFR-002, NFR-003 | **Dado** 390 px, **entonces** no hay desplazamiento horizontal ni errores | `VERIFIED (prototipo local)` (D1, T-móvil, F8) |
