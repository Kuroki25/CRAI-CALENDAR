# 026 · Casos de prueba

**Entorno:** `CRAI-App-Local/` servida con `python -m http.server 8777 --bind 127.0.0.1`, Chromium vía Playwright 1.62.1.
**Datos:** los de `datos-crai.js` y una solicitud ficticia («Persona de prueba», `prueba@demo.uao`).
**Scripts:** [evidence/probar_fusion.js](evidence/probar_fusion.js), [evidence/probar_tema.js](evidence/probar_tema.js), [evidence/probar_tema_reserva.js](evidence/probar_tema_reserva.js).

| ID | AC | Caso | Resultado esperado |
|---|---|---|---|
| TC-001 | AC-001 | Abrir la portada | Dos enlaces de aplicación; logotipo con `naturalWidth > 0` |
| TC-002 | AC-002 | Abrir Reserva y el Calendario con registro de errores | 0 errores; 26 módulos cargados; `--vino` `#7B1C34` |
| TC-003 | AC-003 | Menú → Asesorías → «Elegir fecha» | Abre `calendario/index.html#reservar-<slug>` con el servicio |
| TC-004 | AC-004 | Revisar las fotos de las tarjetas | Imágenes cargadas o iniciales; ninguna foto ajena |
| TC-005 | AC-005 | Contar personas y servicios en `S` del Calendario | Coinciden con `datos-crai.js` |
| TC-006 | AC-006 | Administración de Reserva → Calendario y de vuelta | Ambos enlaces llegan |
| TC-007 | AC-007 | Confirmar una asesoría como «Persona de prueba» | Mensaje en cola para `prueba@demo.uao`, sin «enviado» |
| TC-008 | AC-008 | Calendario → Constancia de correos | Fila con fecha y «Abrir en mi correo» |
| TC-009 | AC-009 | Pulsar el control de tema en cada página y recargar | Cambia el fondo; persiste |
| TC-010 | AC-010 | Oscuro en el Calendario, abrir Reserva | Reserva en oscuro |
| TC-011 | AC-011 | Medir luminancia de tarjeta y constancia en oscuro | Fondo oscuro |
| TC-012 | AC-012 | Repetir en 390 × 844 | `scrollWidth == clientWidth`; 0 errores |
