# 025 · Tareas

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Confirmar en el código cada defecto antes de corregirlo, en vez de confiar en lo documentado | FR-001…FR-004 | DONE (2026-12-07): se verificó `"horas": null` en el catálogo y que `S.dash.pers` solo lo lee `bResumen` |
| T-002 | Comprobar que TD-015 era cierto antes de descartarlo | AC-008 | DONE: `bResumen` sí interpola `salasGrupales()`; el primer `grep` lo había truncado |
| T-003 | Envolver `xComentarios()` para que respete el periodo | FR-001, AC-001, AC-002 | DONE |
| T-004 | Envolver `xbCorreo()` para la nota de alertas | FR-002, AC-003 | DONE |
| T-005 | Envolver `xbInformes()` con el aviso calculado desde las columnas reales | FR-003, AC-004, AC-005 | DONE |
| T-006 | Envolver `bSolicitudes()` para señalar las pendientes vencidas | FR-004, AC-006, AC-007 | DONE |
| T-007 | Verificar que los tokens y las clases usadas existen en el CSS | NFR-002, AC-010 | DONE: `--bd` y `.pill` no existían; se usaron `--line` y `.badge` con fondo `--blk` |
| T-008 | Conectar el módulo en los dos puntos de entrada y declararlo en el manifiesto | FR-005 | DONE |
| T-009 | Escribir y ejecutar la verificación | NFR-001…NFR-003 | DONE: 7 de 7 |
| T-010 | Medir el alcance real de SEC-10 en vez de estimarlo | FR-003 | DONE: 3 de 12 informes, columna `Radicado`, sin nombres ni correos |
| T-016 | Auditar el sitio **ya publicado** recorriendo rutas y paneles, en vez de deducirlo del código | FR-007 | DONE (2026-12-07): 39 comprobaciones; así apareció TD-017, que leyendo el código no se veía |
| T-017 | Repuntar el logotipo institucional a `img/logo.png` | FR-007, AC-013 | DONE |
| T-018 | Hacer que el guardarraíl detecte rutas con `..` y exija que alguien las neutralice | AC-014 | DONE |
| T-011 | Corregir el pie del PDF de `xPDF()` | AC-012, SEC-10 | TODO: exige editar `modulos.js`; necesita aprobación por `024/AC-029` |
| T-012 | Decidir si las solicitudes pendientes caducan solas | Q-028 | TODO: decisión del CRAI |
| T-013 | Configurar los tiempos de respuesta por nivel | Q-011 | TODO: decisión del CRAI |
| T-014 | Corregir `previoMD()`, que adivina la facultad | TD-013 | BLOCKED: `perfil-encuesta.js` es IIFE; exige tocar el archivo, con aprobación |
| T-015 | Revisar si estas correcciones siguen aplicando sobre el ZIP de 26 módulos | Q-059 | TODO: depende de que el equipo entregue el ZIP |
