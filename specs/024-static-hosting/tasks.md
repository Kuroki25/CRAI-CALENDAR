# 024 · Tareas

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Elegir la variante de origen comparando `plataforma` y `prototipo-unificado` | FR-001, A1 | DONE (2026-12-07) |
| T-002 | Copiar los 31 archivos de interfaz a `app/` y comprobar la igualdad con `cmp` | FR-001, AC-001 | DONE |
| T-003 | Verificar que no haya rutas absolutas salvo `/_blob/` | FR-002, AC-030 | DONE |
| T-004 | Revisar `app/` en busca de datos personales antes de considerar publicar | SEC-06, SEC-09 | DONE: solo `crai@uao.edu.co` y datos `demo-` ficticios |
| T-005 | Escribir `js/pages-adaptacion.js`: adjuntos `/_blob/` y rótulo por modo | FR-008, FR-009, FR-010 | DONE |
| T-006 | Añadir `plataforma.html` con clave de almacenamiento propia | FR-004, FR-005, AC-020 | DONE |
| T-007 | Escribir `verificar-publicacion.sh` con sus 6 controles | FR-007, AC-025 | DONE |
| T-008 | Generar `MANIFIESTO.txt` y comprobar que detecta un archivo no declarado | FR-007, AC-026 | DONE |
| T-009 | Escribir el flujo de GitHub Actions que publica solo `app/` | FR-006, AC-027 | DONE |
| T-010 | Escribir el script de verificación y ejecutarlo | NFR-001…NFR-005 | DONE: 25 de 25 |
| T-011 | Guardar capturas y resultados en `evidence/` | AC-002, AC-017, AC-023 | DONE |
| T-012 | Documentar uso, despliegue y límites en `app/README.md` | FR-012 | DONE |
| T-013 | Registrar ADR-013 | `.claude/rules/architecture.md` | DONE |
| T-014 | Registrar Q-058 (rótulo) y Q-059 (módulos ausentes) | A2, A3 | DONE |
| T-015 | Corregir los tres selectores que supuse mal en la primera verificación | AC-004, AC-011, AC-024 | DONE: `#banner` no es el hero, las tarjetas son `.u-type`, el bloqueo de CDN no se aplicaba |
| T-016 | Crear el repositorio en GitHub y agregar el remoto | FR-006 | DONE (2026-12-07): `Kuroki25/CRAI-Calendar-Test`, **público** por decisión del equipo. Se subieron solo `app/`, el flujo, `.gitattributes` y un README: 41 archivos, sin `docs/`, `specs/` ni `references/` |
| T-017 | Activar Pages con origen «GitHub Actions» y obtener la URL | FR-006, AC-027 | DONE (2026-12-07): https://kuroki25.github.io/CRAI-Calendar-Test/ · el flujo corrió con el guardarraíl dentro y terminó bien |
| T-018 | Ejecutar TC-028, TC-029 y TC-030 contra la URL publicada | AC-027, AC-028 | TC-028 y TC-030 DONE (25 de 25 en vivo); **TC-029 pendiente**: falta subir un adjunto y pulsar su enlace |
| T-019 | Obtener la aprobación del CRAI para que el prototipo sea público | ADR-013 | BLOCKED (decisión del CRAI) |
| T-020 | Incorporar los 17 módulos del ZIP del 2026-12-07, si el equipo lo entrega | Q-059 | TODO |
| T-021 | Resolver el texto del rótulo del entorno local | Q-058 | TODO |
| T-022 | Absorber `evidence/verificar-app.js` en la suite versionada | TD-011, spec 022 | TODO |
| T-023 | Decidir si se empaquetan las dependencias en local | Q-049, SEC-05 | TODO |
