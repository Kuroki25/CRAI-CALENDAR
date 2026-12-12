# Evidencia de verificación (2026-12-04)

Scripts de Playwright usados durante el desarrollo del 2026-12-04. Son **evidencia histórica**, no una suite mantenida (TD-011). La cobertura por script y cómo reejecutarlos están en `../../docs/engineering/testing-strategy.md`.

- Rutas: suponen un directorio de trabajo con `paquete/CRAI-Reserva-UAO/` y `shots/`, y algunos un servidor en `http://localhost:8765` sirviendo el prototipo unificado.
- Red: bloquean CDN y fuentes externas. `t24.js` sirve jsPDF desde `vend/node_modules` (instalar `jspdf@2.5.1` y `jspdf-autotable@3.8.2`).
- Datos: ficticios (usuarios de la demo o generados por el script).
- Resultados observados el 2026-12-04: registrados en `../../docs/handoff/progress.md`.
