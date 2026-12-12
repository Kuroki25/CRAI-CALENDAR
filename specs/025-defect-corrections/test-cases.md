# 025 · Casos de prueba

**Entorno:** `app/` servida con `python -m http.server 8765 --bind 127.0.0.1`, Chromium
1255 vía Playwright 1.62.1.

**Datos:** los ficticios de `demoGenerar`. La solicitud vencida de TC-006 la crea el propio
script con `claim()` y `putItem()`, las mismas funciones que usa la aplicación, para que
pruebe el camino real y no un estado inventado.

**Cómo reejecutarlos:**

```bash
cd app && python -m http.server 8765 --bind 127.0.0.1 &
PW=/ruta/a/node_modules/playwright node evidence/verificar-correcciones.js http://127.0.0.1:8765 ./salida
```

| ID | AC | Pasos | Resultado esperado | Resultado observado |
|---|---|---|---|---|
| TC-001 | AC-002 | Fijar el periodo 1990-01-01 a 2099-12-31 y contar los comentarios | Todos | 248 |
| TC-002 | AC-001 | Fijar desde y hasta en la fecha del comentario más reciente y contar | Solo los de ese día; ninguno fuera | 7 en el día, **0 fuera** |
| TC-003 | AC-003 | Entrar como personal, abrir «Buzón y escalamiento» y leer la nota de alertas | Dice que no hay tiempos configurados; no muestra un conteo | «No hay tiempos de respuesta configurados…»; `horas` nulas en los 3 niveles |
| TC-004 | AC-004, AC-005 | Recorrer los 12 informes y leer el aviso de la vista previa | Los que llevan columna identificadora se avisan nombrándola; el resto se rotula agregado | 3 avisados (quejas, casos, mantenimiento) con `Radicado`; 9 agregados |
| TC-005 | AC-006, AC-007 | Crear una solicitud pendiente con fecha de ayer y abrir «Solicitudes pendientes» | Aparece el aviso con el total y la fila queda marcada, sin cancelarse | Aviso presente, 1 fila con «Franja retenida», estado `pendiente` intacto |
| TC-006 | AC-010 | Leer el color de fondo de la insignia | Distinto de `#D50032` | `rgb(201,51,63)` |
| TC-007 | AC-009 | Cargar la aplicación y recorrer las vistas tocadas | Sin errores de página ni de consola | 0 errores |
| TC-008 | AC-011 | Medir el exceso horizontal a 390 px con los avisos | 0 | 0 px |
| TC-009 | AC-008 | `cmp` de `app/` contra `references/` y `diff` de `index.html` | Solo `index.html` difiere, por dos `<script>` añadidos | 30 iguales; `diff`: `39a40,41` |
| TC-010 | AC-012 | Descargar un PDF del informe 7 y leer el pie | El pie sigue afirmando que no hay información personal | **Pendiente de corregir**, no de verificar: el defecto es conocido y documentado |

## Nota sobre las capturas

En `g-solicitudes-1366.png` y `h-informes-1366.png` el encabezado dice «Resumen general»
sobre el cuerpo de otra sección. **Es un artefacto del script, no un defecto:** para
cambiar de pestaña llama solo a `renderAdminBody()`, mientras que el manejador real del
menú lateral (`base.js:501`) llama además a `renderAdminTools()`, que es el que repinta el
encabezado. Se comprobó en el código antes de darlo por bueno. Lo que las capturas sí
prueban es el cuerpo: el aviso, la fila marcada y el rótulo del informe.

## Lo que estos casos no prueban

- **El PDF descargado.** TC-010 describe un defecto que sigue abierto (SEC-10), no una
  corrección verificada.
- **Los 17 módulos ausentes** (Q-059): no están en el repositorio.
- **Accesibilidad completa.** No se ejecutó axe-core; NFR-002 solo comprueba el color
  reservado. La revisión completa es de la spec [022](../022-regression-suite/spec.md).

## Las 8 funciones ausentes, comprobadas por comportamiento

No se dedujeron de una lista de archivos: se buscaron en la aplicación en ejecución, por
texto visible y por función global. Ninguna respondió.

| Función | Qué pide el encargo del 2026-12-07 | Estado |
|---|---|---|
| Reservas múltiples | «Añadir a mi lista», consultar, quitar, confirmación consolidada (§6) | No existe |
| Repetir en otras fechas | Fechas sueltas, rangos, días de semana, conflictos (§6) | No existe |
| Recurrencias del personal | Series, edición con alcance sobre la serie (§7) | No existe |
| Reservar a nombre de otro | Solicitantes registrados y no registrados (§7) | No existe |
| Calendario semana y mes | Navegación temporal, leyendas, crear desde un hueco (§7) | No existe |
| Renovación | Solo si está habilitada y autorizada (§5) | No existe |
| Idiomas | «Los idiomas existentes» (§12) | No existe |
| Tema oscuro | «Tema oscuro» (§12) | No existe |

Sí existen, y funcionan: **bloqueos y mantenimiento**, el calendario diario del personal,
las políticas de reserva, el catálogo y los formularios configurables, usuarios y roles,
auditoría, los 12 informes, los planes de acción, las encuestas y los casos con radicado.

Implementarlas es la spec que falta, y depende de Q-059: el ZIP del equipo las trae. El
encargo prohíbe expresamente escribirlas desde cero («no amplíes el proyecto con módulos
nuevos que no estén respaldados por el ZIP»), y hacerlo crearía la aplicación paralela que
`CLAUDE.md` prohíbe.
