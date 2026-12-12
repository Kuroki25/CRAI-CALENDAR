# 027 · Casos de prueba

**Entorno:** `CRAI-App-Local/` servida con `python -m http.server 8777 --bind 127.0.0.1`,
Chromium vía Playwright 1.62.1.

**Datos:** ficticios. Las cuatro cuentas de demostración (`*@demo.uao.edu.co`) y las
reservas de `demoGenerar`. Lo que una prueba necesita lo crea con las mismas funciones de la
aplicación (`claim`, `putItem`, `CRAI_USO.iniciar`), no escribiendo estados a mano. Para no
depender de la hora real, las pruebas de sesión fijan el reloj del servicio simulado
(`crai-uso-desfase`) y lo restablecen al terminar.

**Cómo reejecutarlos:**

```bash
cd CRAI-App-Local && python -m http.server 8777 --bind 127.0.0.1 &
export PW=/ruta/a/node_modules/playwright
for t in probar_fusion probar_a probar_f probar_b probar_bc probar_cde probar_g probar_tema probar_tema_reserva; do
  node evidence/$t.js http://127.0.0.1:8777 ./salida
done
```

`evidence/env.sh` trae la ruta usada el 2026-12-10, que apunta a un Playwright instalado en
otro proyecto del mismo equipo: ajústala.

| TC | AC | Prueba | Pasos | Resultado esperado |
|---|---|---|---|---|
| TC-001 | AC-001, AC-002 | A-1…A-17 | Sembrar v3, cargar v4, editar, recargar | Ediciones y reservas intactas; enlaces de siempre |
| TC-002 | AC-003…AC-006 | B-1…B-14 | Ingresar, salir, vencer, cambiar de cuenta | Destino conservado; datos separados; sin contraseñas guardadas |
| TC-003 | AC-007 | BC-1…BC-13 | Abrir el panel sin cuenta; reservar sin cuenta | Panel cerrado; reserva exige ingreso |
| TC-004 | AC-008…AC-012 | C-1…C-17 | Iniciar, recargar, renovar fuera y dentro del umbral, dos pestañas, sin red | Fin fijo; rechazos con motivo; un solo ganador |
| TC-005 | AC-013 | D-1…D-3 | Abrir `/equipo/?pc=r-pc-01` | Rótulo de simulador; sin desbordes a 390 px |
| TC-006 | AC-014, AC-015 | C-15, C-16 | Monitoreo con un latido de hace 10 min | «Sin conexión» en disponibilidad y conexión |
| TC-007 | AC-016…AC-021 | E-1…E-12 | Reportar desde el equipo: adjunto falso, código de otro equipo, anónimo, doble clic | Precarga; rechazos con motivo; un caso; equipo sigue activo |
| TC-008 | AC-022 | G-14, G-15 | Cámara falsa de Chromium y `BarcodeDetector` simulado que lee `115352`; luego sin lector | PC-02 elegido, cámara apagada; aviso sin lector |
| TC-009 | AC-025, AC-026, AC-032 | G-2…G-5 | PDF de 6 MB y de 4,5 MB; Laura abre `#caso-<radicado>` | Rechazo; radicado; enlace entrega 4,50 MB |
| TC-010 | AC-027 | G-1 | Navegador nuevo, abrir solo la pantalla del equipo | Formulario listo, marco retirado |
| TC-011 | AC-028 | G-9…G-11 | Carlos inicia sin reserva; reservar la franja siguiente y la posterior al fin | Ocupada y rechazada; la posterior se reserva; 0 franjas virtuales guardadas |
| TC-012 | AC-029, AC-030 | G-6…G-8, G-13 | Valentina con reserva confirmada; Santiago con pendiente | «En curso» con historial; Santiago sin reserva; al cerrar, «finalizada» |
| TC-013 | AC-031 | G-12 | Laura pulsa «Finalizar sesión» y confirma | Sesión finalizada por «personal» |
| TC-014 | AC-033 | tema, `probar_tema_reserva` | Claro, oscuro, 390 px | 0 errores, 0 px de exceso |
