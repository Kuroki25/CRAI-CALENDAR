# 027 · Criterios de aceptación

Verificados el **2026-12-10** sobre `CRAI-App-Local/` servida por HTTP, Chromium vía
Playwright 1.62.1, escritorio 1280 × 900 y celular 390 × 844. La prueba que respalda cada
criterio va entre paréntesis; su salida está en [evidence/resultados.txt](evidence/resultados.txt).

| ID | FR | Criterio | Estado |
|---|---|---|---|
| AC-001 | FR-001, FR-002 | **Dado** datos de una versión anterior con ediciones y reservas, **cuando** se carga la nueva, **entonces** se conservan y no hay duplicados | `VERIFIED (prototipo local)` (A) |
| AC-002 | FR-002 | **Dado** un enlace público ya circulando (`#reservar-de-cero-a-codigo`), **entonces** sigue abriendo el mismo servicio | `VERIFIED (prototipo local)` (A, fusión) |
| AC-003 | FR-005 | **Dado** una ruta protegida sin sesión, **cuando** se ingresa, **entonces** se vuelve a esa ruta | `VERIFIED (prototipo local)` (B) |
| AC-004 | FR-004 | **Dado** dos cuentas de usuario, **entonces** ninguna ve las reservas ni solicitudes de la otra | `VERIFIED (prototipo local)` (B, BC) |
| AC-005 | FR-006 | **Dado** una cuenta de usuario, **cuando** pulsa «Vista de administración» o abre `#admin`, **entonces** no entra | `VERIFIED (prototipo local)` (B) |
| AC-006 | FR-007 | **Entonces** ninguna contraseña aparece en `localStorage`, en la URL ni en los eventos | `VERIFIED (prototipo local)` (B, C-3) |
| AC-007 | FR-003 | **Dado** el panel del Calendario sin cuenta de personal, **entonces** está cerrado; las páginas públicas siguen abiertas | `VERIFIED (prototipo local)` (BC) |
| AC-008 | FR-008 | **Dado** una sesión de uso, **cuando** se recarga la pantalla, **entonces** la hora de fin no cambia | `VERIFIED (prototipo local)` (C-4) |
| AC-009 | FR-009 | **Dado** que faltan más de 10 min, **entonces** «Renovar» se rechaza con motivo; dentro del umbral se aprueba | `VERIFIED (prototipo local)` (C-8, C-9, C-10) |
| AC-010 | FR-009 | **Dado** una reserva de otra persona justo después, **entonces** la renovación se rechaza diciendo a qué hora | `VERIFIED (prototipo local)` (C-11) |
| AC-011 | FR-010 | **Dado** dos inicios o dos renovaciones simultáneas, **entonces** solo uno se aplica | `VERIFIED (prototipo local)` (C-7, C-12) |
| AC-012 | FR-008 | **Dado** pérdida de conexión, **entonces** el tiempo sigue con el último fin conocido y al volver se recupera el real | `VERIFIED (prototipo local)` (C-13, C-14) |
| AC-013 | FR-013 | **Entonces** la pantalla del equipo dice que es un simulador y que no bloquea el computador | `VERIFIED (prototipo local)` (D-2) |
| AC-014 | FR-011 | **Dado** el personal, **cuando** abre el monitoreo, **entonces** ve los 40 equipos con disponibilidad, estado operativo, conexión, sesión, reservas y fallos | `VERIFIED (prototipo local)` (C-15) |
| AC-015 | FR-012 | **Dado** un equipo sin latido, **entonces** aparece «Sin conexión», no «Libre» | `VERIFIED (prototipo local)` (C-16) |
| AC-016 | FR-014 | **Dado** «Reportar fallo» en el equipo, **entonces** el formulario llega con equipo, tipo y datos de la persona | `VERIFIED (prototipo local)` (E-1) |
| AC-017 | FR-015 | **Dado** un reporte anónimo sin cuenta, **entonces** se registra sin nombre ni correo y pide guardar el radicado | `VERIFIED (prototipo local)` (E-8, E-10) |
| AC-018 | FR-019 | **Dado** un doble clic al enviar, **entonces** queda un solo caso | `VERIFIED (prototipo local)` (E-9) |
| AC-019 | FR-020 | **Entonces** el reporte no cambia el estado del equipo | `VERIFIED (prototipo local)` (E-7) |
| AC-020 | FR-016 | **Dado** un archivo `.png` que en realidad es otra cosa, **entonces** se rechaza | `VERIFIED (prototipo local)` (E-3) |
| AC-021 | FR-017 | **Dado** un código de barras de otro equipo, **entonces** se avisa al cambiar y se rechaza al enviar | `VERIFIED (prototipo local)` (E-4) |
| AC-022 | FR-018 | **Dado** el botón de cámara, **entonces** no hay video antes de pulsarlo; al leer un código se elige el equipo y la cámara se apaga; sin lector, se dice | `VERIFIED (prototipo local)` con cámara y lector simulados (G-14, G-15). Falta etiqueta física (T-022) |
| AC-023 | FR-021 | **Dado** una invitación, **entonces** activa una cuenta de personal y no se puede usar dos veces | `VERIFIED (prototipo local)` (F, BC) |
| AC-024 | FR-023, FR-024 | **Entonces** los filtros se combinan, Jhon aparece en dos áreas y no queda «CRAI Cultural» | `VERIFIED (prototipo local)` (A) |
| AC-025 | FR-026 | **Dado** un PDF de 4,5 MB, **entonces** se adjunta; uno de 6 MB se rechaza; `localStorage` no crece | `VERIFIED (prototipo local)` (G-2, G-3, G-5) |
| AC-026 | FR-027 | **Dado** un caso con adjunto, **cuando** el personal lo abre, **entonces** el enlace entrega el archivo completo | `VERIFIED (prototipo local)` (G-4: 4,50 MB, `application/pdf`) |
| AC-027 | FR-028 | **Dado** un navegador sin datos, **cuando** se abre la pantalla del equipo, **entonces** queda lista sin abrir Reserva | `VERIFIED (prototipo local)` (G-1) |
| AC-028 | FR-029 | **Dado** una sesión activa sin reserva, **entonces** Reserva muestra la franja ocupada, rechaza reservarla y permite la siguiente libre; nada se escribe en la ocupación | `VERIFIED (prototipo local)` (G-9, G-10, G-11) |
| AC-029 | FR-030 | **Dado** una sesión sobre la reserva propia, **entonces** la reserva pasa a «en curso» conservando el historial; al finalizar, a «finalizada» y se liberan las franjas restantes | `VERIFIED (prototipo local)` (G-7, G-8, G-13) |
| AC-030 | FR-031 | **Dado** una reserva pendiente, **entonces** la sesión se inicia como sin reserva | `VERIFIED (prototipo local)` (G-6) |
| AC-031 | FR-032 | **Dado** el personal en el monitoreo, **cuando** pulsa «Finalizar sesión» y confirma, **entonces** la sesión termina con motivo «personal» | `VERIFIED (prototipo local)` (G-12) |
| AC-032 | FR-033 | **Dado** una administradora en vista de usuario, **cuando** abre `#caso-…`, **entonces** ve el caso | `VERIFIED (prototipo local)` (G-4) |
| AC-033 | FR-025 | **Entonces** no hay errores de página ni desplazamiento horizontal a 390 px, en claro y en oscuro | `VERIFIED (prototipo local)` (tema, D-3, «sin errores» de cada suite) |
