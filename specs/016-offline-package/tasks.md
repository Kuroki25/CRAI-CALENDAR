# Spec 016 · Tareas

> Estado:
> - `DONE`: implementado en el paquete entregado el 2026-12-04.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta o de una decisión.
>
> Cada tarea traza a `FR` o `NFR` y, cuando aplica, a `AC`. Las `DONE` se reconstruyen a partir del código del paquete y del registro de [../../docs/handoff/progress.md](../../docs/handoff/progress.md).

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Implementar `runtime-local.js`: `window.claude = { use }` con `db`, `user`, `assets` y `downloads`, sin tocar `base.js` | FR-003, FR-004, FR-008, FR-012; AC-003, AC-004 | DONE |
| T-002 | Persistencia en `localStorage` con claves derivadas de `CRAI_LOCAL.clave`, volcado diferido, clonado y try/catch; semilla desde `window.CRAI_SEED` | FR-006, FR-007, NFR-005; AC-006, AC-007 | DONE |
| T-003 | *Leases* en memoria (`acquire`, `release`, mínimo 1000 ms) para que BR-006 funcione sin cambiar `withLease` ni `claim` | FR-005; AC-005 | DONE |
| T-004 | Barra «Entorno local»: rótulo, cambio de rol, «Reiniciar datos» y exportación de la base local | FR-009, FR-010, FR-011, NFR-007; AC-009, AC-010, AC-011 | DONE |
| T-005 | Separar los dos entornos con `window.CRAI_LOCAL` y dejar `DEMO_UID`, `demoGenerar` y la `.demobar` solo en `demo/`; declarar el orden de carga en los dos `index.html` | FR-013, FR-014, FR-015, FR-017; AC-013, AC-014, AC-015, AC-017 | DONE |
| T-006 | Condicionar las migraciones locales (`migrarServicios`, `encuestas/enc-general`) a que la copia sea local | FR-016; AC-016 | DONE |
| T-007 | Armar `datos/` (catálogo exportable sin datos personales, catálogos de perfil, códigos de barras), `despliegue/` (tres esquemas y el worker), `recursos/`, `propuesta-bienvenida/`, `LEEME.md` y `documentacion.html` | FR-001, FR-018, FR-019, FR-020, FR-021, FR-022, NFR-004; AC-018, AC-019, AC-020 | DONE |
| T-008 | Reconstruir la evidencia por `file://` del paquete **vigente** (sin `recomendaciones.js`), con rutas relativas y sin datos de sesión; cubrir TC-001…TC-021 | NFR-001, NFR-002, NFR-003; AC-001…AC-021 | TODO (depende de la spec 022, TD-011) |
| T-009 | Corregir `LEEME.md`: retirar la fila de `recomendaciones.js`, arreglar la tabla de «Módulos agregados» y listar `datos/catalogos-encuesta.json` en «Estructura» | FR-021; AC-021 | TODO (TD-009, TD-010) |
| T-010 | Regenerar `documentacion.html` con el flujo unificado y los módulos del 2026-12-04, o marcarla explícitamente como histórica y remitir a `docs/` | FR-021; AC-021 | TODO (TD-010) |
| T-011 | Decidir y, si se aprueba, implementar el empaquetado local de qrcodejs 1.0.0, xlsx 0.18.5, jsPDF 2.5.1, AutoTable 3.8.2 y Hanken Grotesk, con SRI o sin CDN | FR-023, NFR-002 | BLOCKED (decisión; SEC-05, ADR-007) |
| T-012 | Revisar el paquete con el equipo CRAI y obtener la aprobación formal de su contenido y de sus rótulos | FR-015, NFR-009, A2 | BLOCKED (revisión del CRAI) |
| T-013 | Ejecutar los esquemas de `despliegue/` en un PostgreSQL de prueba de la UAO y registrar el resultado; hoy es `UNKNOWN` si compilan | FR-020 | BLOCKED (Q-007; ver spec 020) |
| T-014 | Auditoría de accesibilidad de la barra local (contraste, foco, teclado, área táctil de 44 px en celular) | NFR-007; AC-009 | TODO |
| T-015 | Verificar en el paquete vigente que no hay desplazamiento horizontal en iPhone 13, hoy comprobado solo en las versiones publicadas | NFR-003; AC-002 | TODO |
| T-016 | Revisar el rótulo «Datos de ejemplo» de la barra local en `plataforma/`, que lleva el catálogo real | FR-009, A2 | BLOCKED (decisión; sin `Q` asignada) |
| T-017 | Decidir cuál lista de programas viaja en `datos/` y retirar la duplicada | FR-019 | BLOCKED (Q-020, TD-001; ver spec 021) |
