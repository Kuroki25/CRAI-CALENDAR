# Estrategia de pruebas

> Responsabilidad: qué se ha probado, con qué evidencia y qué pruebas faltan. Los casos de prueba de cada funcionalidad viven en su spec (`specs/NNN-*/test-cases.md`). Aquí se definen los niveles, las herramientas y la regresión.

## Estado real

- **No existe una suite de pruebas versionada** ni un comando de pruebas del proyecto. Tampoco `package.json` ni CI.
- **Evidencia disponible:** 30 scripts de Playwright usados durante la sesión del 2026-12-04, en `references/verification-evidence/`. Están escritos para el directorio de trabajo de aquella sesión:
  - `paquete/CRAI-Reserva-UAO/...` por `file://`;
  - `http://localhost:8765` sirviendo `prototipo-unificado/`.

  Son **evidencia histórica**: no se ejecutan tal cual (TD-011). Ver «Cómo reejecutarlos».
- La documentación del 2026-12-03 menciona pruebas con jsdom (reservas, experiencia, computadores, salas en grupo, tiempos, identificación, programas, agrupación por piso, demo). **Esos scripts no se conservaron.**
- No hay pruebas de accesibilidad automatizadas, de seguridad, de carga ni de usabilidad con personas.

## Cobertura de la evidencia conservada

| Script | Qué verifica | Funcionalidad |
|---|---|---|
| t1–t4, t8, t13 | Prototipo unificado: búsqueda, menú «Reservar espacio», selección, modal de recomendaciones, bloqueo de confirmación sin aceptar, grilla, celular | F-15, F-20 |
| t5–t7 | «Servicio relacionado» en la solicitud (listas de servicios vigentes) | F-11, PDR-010 |
| t9–t11 | Paquete: formulario de reserva y grilla. **Caducados en la parte de recomendaciones:** usan `#rqDlg`, `#rqBox`, `#rqCss`, `#rqA` y `#rqGo` de `recomendaciones.js`, retirado (ADR-012, TD-009); hoy los selectores son `#uRec`, `#uRecA` y `#uRecGo`. Solo **t9** interactúa con ellos (`p.check('#rqA')`, `p.click('#rqGo')`) y por eso falla; t10 y t11 solo los leen como booleanos y su aserción quedó vacía. **No acreditan F-15** | F-02; F-15 **no cubierta** |
| t12, t17, t18 | Aviso de fin, encuesta de 9 preguntas (validaciones, condicionales, duplicados, pendientes, 9 espacios), panel y exportación, íconos «Diligenciar» | F-16, F-19 |
|  | **Salvedad sobre t12:** se escribió contra la **primera versión** de la evaluación (`q1`…`q5`, `calificacion`, `.fr-star`) y no es reejecutable contra las 9 preguntas actuales. La cobertura real de F-16 la dan t17 y t18, como ya indica `project-status.md` | |
| t14–t16 | Encuesta general: perfil dinámico, asistente por secciones (Anterior, Siguiente, Finalizar), administración | F-17 |
| t19–t21, t26, t27 | Perfil dinámico en «Mis datos» y en el formulario de reserva; sincronización; plataforma y demo | F-18 |
| t22–t24 | Filtros de informes, facultad canónica, PDF con nombres completos | F-14 |
| t25, t28 | Recorrido completo con el diseño unificado en demo y plataforma (escritorio y celular, sin desbordamiento horizontal) | F-20 |
| `dump.js` | Exportación del catálogo en ejecución | — |

Resultados observados el 2026-12-04, registrados en [../handoff/progress.md](../handoff/progress.md): sin errores de página y todos los casos esperados cumplidos.

### Cómo reejecutarlos

Requisitos: Node 18+ y Playwright con Chromium.

1. Crear un directorio de trabajo con `paquete/CRAI-Reserva-UAO` → copia de `references/original-prototype/paquete-CRAI-Reserva-UAO`.
2. Para t1–t5, t8 y t13, servir `prototipo-unificado/` en el puerto 8765 (por ejemplo `python3 -m http.server 8765`).
3. Ejecutar `node tNN.js` desde ese directorio. Los scripts bloquean CDN y fuentes externas; algunos necesitan las capturas en `shots/`.

## Prototipo integrado local

Las specs 026–028 tienen **suites reejecutables** de Playwright sobre `CRAI-App-Local/` (fuera de este repositorio),
guardadas en la evidencia de cada spec. Al **2026-12-11** pasan **198 de 198** comprobaciones:

| Suite | Script | Comprobaciones | Cubre |
|---|---|---|---|
| `fusion` | `specs/026-fusion-calendario/evidence/probar_fusion.js` | 19 | F-26, F-27 (026) |
| `tema` | `specs/026-fusion-calendario/evidence/probar_tema.js` | 12 | Tema común (026/FR-011…FR-013) |
| `tema_reserva` | `specs/026-fusion-calendario/evidence/probar_tema_reserva.js` | 9 | Control de tema en Reserva y portada |
| `a` | `specs/027-cuentas-sesiones-equipos/evidence/probar_a.js` | 24 | Fuente única, siembra y migración, directorio, filtros de Asesorías |
| `b`, `bc` | `…/027…/evidence/probar_b.js`, `probar_bc.js` | 14 + 13 | Cuentas, roles, rutas protegidas, cerrojo del Calendario (F-29) |
| `cde` | `…/027…/evidence/probar_cde.js` | 33 | Sesiones de uso, pantalla del equipo, reporte de fallo y adjuntos (F-30, F-31) |
| `f` | `…/027…/evidence/probar_f.js` | 15 | Directorio e invitaciones |
| `g` | `…/027…/evidence/probar_g.js` | 18 | Correcciones del 2026-12-10 (ocupación compartida, llegada por sesión) |
| `actividades` | `specs/028-calendario-actividades/evidence/probar_actividades.js` | 41 | Calendario de actividades, áreas, fotos en administración (F-32) |

**Cómo reejecutarlas:**

1. Servir la carpeta: `python -m http.server 8777 --bind 127.0.0.1` dentro de `CRAI-App-Local/` (o `abrir.cmd`).
2. Definir `PW` con la ruta al paquete `playwright` instalado (`export PW="$(npm root -g)/playwright"`).
3. `node <script>` desde una carpeta de trabajo; las suites crean datos ficticios rotulados en contextos aislados del navegador.

Además, `CRAI-App-Local/PRUEBAS-MANUALES.md` es el guion para una persona (8 bloques, con casillas).

Límites: no hay CI ni `package.json` (TD-022); las suites dependen de la hora real salvo las de sesiones, que fijan el
reloj simulado (`crai-uso-desfase`).

## Niveles de prueba (objetivo)

| Nivel | Qué cubre | Herramienta sugerida | Estado |
|---|---|---|---|
| Unitarias | Funciones puras de reglas: `estadoRango`, `conjunto`, `motivoTipo`, `validar`, `xInd`, `facCanon`, `alternativas` | A definir con el stack (ADR-006); hoy serían posibles con Node y jsdom | PENDING |
| Integración | Reserva ↔ ocupación ↔ perfil; encuesta ↔ respuestas; caso ↔ radicado ↔ cola | Ídem, sobre el runtime local | PENDING |
| End-to-end | Recorridos de [../design/user-flows.md](../design/user-flows.md) en escritorio y celular | Playwright | Evidencia manual (t25–t28); suite PENDING |
| Regresión | Escenarios mínimos (abajo) en cada cambio | Playwright | PENDING |
| Accesibilidad | WCAG 2.1 AA: axe-core en cada pantalla, recorrido con teclado, lector de pantalla en grilla y modales | `@axe-core/playwright` + revisión manual | PENDING |
| Seguridad | Hallazgos SEC-01…SEC-06; OWASP Top 10 cuando exista backend | Revisión + pruebas de reglas de acceso (`as_level`) | PENDING |
| Concurrencia | Dos usuarios reservando la misma franja al mismo tiempo (escenario 14 de la spec original) | Dos contextos de Playwright en paralelo contra la versión publicada o el backend | PENDING; probado según la documentación del 2026-12-03, sin evidencia |
| Usabilidad | Tareas reales con estudiantes y personal del CRAI: encontrar y reservar, cancelar, evaluar | Sesiones moderadas | PENDING |
| Rendimiento y carga | Primera vista útil, latencia de la API y escalones de concurrencia de Calendarios CRAI (030) | Por elegir al ratificar ADR-020 | PENDING (planificado) |

Para Calendarios CRAI, ADR-022 fija Vitest en el backend y el frontend (ADR-020 decía Jest en el backend) y Playwright para recorridos.

### Calendarios CRAI (`plataforma/`)

Cómo levantarla: [../../plataforma/README.md](../../plataforma/README.md).

| Nivel | Dónde | Comando | Último resultado |
|---|---|---|---|
| Unitarias (reglas de permisos) | `plataforma/api/src/**/*.spec.ts` | `npm test` en `api` | 9 de 9 (2026-12-13) |
| Integración contra PostgreSQL | `plataforma/api/test/*.e2e-spec.ts`; cada ejecución crea y borra su base `crai_prueba_<marca>` | `npm run test:e2e` en `api` | 17 de 17 (2026-12-13) |
| Componentes | `plataforma/calendarios-web/src/pruebas/` (API simulada) | `npm test` en `calendarios-web` | 7 de 7 (2026-12-13) |
| Recorrido en Chrome | `specs/030-calendarios-crai-plataforma/evidence/recorrido_fase1.js`: escritorio, iPhone 13 y modo oscuro; desplazamiento horizontal, etiquetas, áreas táctiles de 44 px, contraste ≥ 4,5:1, permisos y errores de consola | `CLAVE=<SEMILLA_CLAVE> PW=<ruta a playwright> node recorrido_fase1.js` | 78 de 78 (2026-12-13, `resultado-fase1-2026-12-13.txt`) |

El recorrido necesita la API y el frontend levantados sobre una base sembrada; usa Chrome instalado (`channel: "chrome"`), sin descargar navegadores.

## Rendimiento y carga (planificado)

Nada de esta sección se ha ejecutado. Metas propuestas en [030/spec.md](../../specs/030-calendarios-crai-plataforma/spec.md#metas-iniciales-por-validar), no garantías.

| Escenario | Qué mide | Condición |
|---|---|---|
| Primera vista útil | Tiempo hasta ver el calendario con datos, meta ≤ 2,5 s | Dispositivo, red y definición acordados (Q-076) |
| Latencia de la API | p95 de las operaciones habituales, meta < 500 ms | Operaciones incluidas e infraestructura de referencia (Q-076) |
| Carga escalonada | 100, 500 y 1.000 usuarios concurrentes con pausas y acciones realistas (consultar semana, filtrar, abrir detalle; una fracción del personal edita) | Proporción de acciones según Q-075 |
| Cambios simultáneos | Detección de conflictos, sin pérdida silenciosa | Dos o más sesiones sobre la misma actividad |
| Recuperación | Restauración de un respaldo en un entorno de prueba | RPO y RTO de Q-077 |

**Los escalones de carga no son una estimación del uso real**: son escenarios para encontrar el primer cuello de botella. El dimensionamiento real depende de Q-074. Dato confirmado: más de 5.000 usuarios diarios distribuidos durante el día y picos en parciales e inducciones (030/NFR-022); la concurrencia sigue sin medir y no se deduce de ese dato. Cada ejecución debe registrar entorno, datos, versión y resultado antes de citarse como evidencia.

## Escenarios de regresión mínimos

Derivados de la spec original §23 y de lo implementado. Cada uno debe tener una prueba automatizada.

1. Un estudiante reserva un cubículo disponible.
2. Otro usuario intenta la misma franja → conflicto.
3. Una sala en grupo con personas ≤ capacidad; con más → error.
4. Bloqueo por mantenimiento → no reservable.
5. Cancelación ≥ 30 min antes; dentro del límite, el botón no aparece.
6. Capacitaciones o Digicampus → pendiente → aprobar o rechazar.
7. Ingreso con código; procesar inasistencias tras la tolerancia.
8. Límites por día y semana según el tipo de usuario.
9. Duración por encima del máximo → aviso con ajuste, sin recorte silencioso.
10. Recomendaciones no aceptadas → no se confirma; aceptadas → se guardan con su versión.
11. Encuesta de reserva: solo reservas terminadas no canceladas; una por reserva.
12. Perfil: cambiar de tipo borra el dato anterior y se sincroniza en los tres lugares.
13. Filtros de informes por programa, facultad y servicio, y PDF con nombres completos.
14. Nueva categoría creada en administración aparece sin cambiar código.
15. Celular (390px): sin desplazamiento horizontal; la grilla se desplaza dentro de su caja.

## Usabilidad

No hay pruebas con usuarios registradas. Antes de declarar aprobada la spec 001 se recomienda:
- al menos 5 estudiantes y 2 personas del CRAI;
- tareas cronometradas de búsqueda y reserva, con tasa de éxito y errores.

Es una recomendación: `PROPOSED`.

## Reglas

- Ninguna funcionalidad pasa a `VERIFIED` sin evidencia reproducible: script, resultado y fecha.
- La evidencia indica el entorno: prototipo local, versión publicada o producción.
- Los datos de prueba son ficticios y nunca se usan datos personales reales.
