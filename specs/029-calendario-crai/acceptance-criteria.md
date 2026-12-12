# 029 · Criterios de aceptación

Evidencia: suites de 026–028 sobre `CRAI-App-Local/` (Chromium, Playwright 1.62.1, 2026-12-11).

| ID | FR | Criterio | Estado |
|---|---|---|---|
| AC-001 | FR-001 | **Dado** un servicio publicado, **cuando** se abre `#reservar-<slug>` o `#p-<slug>`, **entonces** la página lo identifica sin menú del personal | `VERIFIED (prototipo local)` (026 B1; 027 A) |
| AC-002 | FR-002 | **Dado** un horario libre, **cuando** se confirma con cuenta, **entonces** la reunión queda `confirmada` y el horario deja de ofrecerse | `VERIFIED (prototipo local)` (026 M1; 027 BC) |
| AC-003 | FR-003 | **Dado** una reunión, **cuando** se reprograma, **entonces** hay una nueva y la anterior queda `cancelada` | `UNKNOWN` |
| AC-004 | FR-005 | **Dado** una capacitación publicada con cupo, **cuando** alguien se inscribe, **entonces** ocupa cupo; sin cupo y con lista de espera, queda `espera` | Parcial: inscripción `VERIFIED (prototipo local)` (028 V6i, V7b); lista de espera `UNKNOWN` |
| AC-005 | FR-006 | **Entonces** la agenda pública muestra solo capacitaciones publicadas y eventos públicos | `VERIFIED (prototipo local)` (028 P-1) |
| AC-006 | FR-004 | **Dado** una solicitud que cumple una regla, **entonces** se asigna al área y profesional de la regla | `UNKNOWN` |
| AC-007 | FR-008, FR-009 | Encuestas, sondeos y tareas automáticas funcionan según su configuración | `UNKNOWN` |
| AC-008 | FR-011 | **Dado** oscuro en el Calendario, **entonces** Reserva abre en oscuro | `VERIFIED (prototipo local)` (026 T-compartida) |
