# Spec 022 · Suite de regresión versionada

| Campo | Valor |
|---|---|
| Estado de la spec | `PROPOSED`. No agrega funcionalidad al producto: crea la red de seguridad que permite cambiarlo |
| Implementación | **No.** No existe `package.json`, ni comando de pruebas, ni CI (TD-011) |
| Verificación | **No aplica:** nada que verificar todavía. Los `AC` quedan `No verificado` |
| Aprobación | **PENDING.** Es la prioridad 3 de `CLAUDE.md` y el paso 1 de [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md#transición-incremental-propuesta), sin aprobación formal del CRAI |
| Fuente | S01 §23 (14 escenarios mínimos) y §24 («Pruebas funcionales» como entregable); S01 §20 (persistencia real y varios usuarios); EVID (`references/verification-evidence/`); [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md); `.claude/rules/testing.md`; tarea [001/T-012](../001-unified-availability/tasks.md) |
| Código | Ninguno. Destino propuesto: `tests/` en la raíz y la evidencia en `specs/NNN-*/evidence/` |
| Deuda y riesgo | Resuelve **TD-011**; mitiga **R-05** |

## Principio

**Antes de cambiar el prototipo hay que poder demostrar, con un solo comando, que sigue haciendo lo mismo.**

## Problema

1. **No existe suite versionada.** Sin `package.json`, sin comando de pruebas y sin CI (TD-011).
2. **La evidencia no se ejecuta tal cual.** Los 30 scripts de `references/verification-evidence/` (`t1`…`t28`, `dump.js`, `chk.js`) suponen el directorio de trabajo de la sesión del 2026-12-04 (`paquete/CRAI-Reserva-UAO/…` y `http://localhost:8765`).
3. **Parte de esa evidencia ya no es reproducible.** `t9` marca, acepta y lee `#rqA`, `#rqGo`, `#rqDlg` y `#rqBox`, selectores del módulo **retirado** `recomendaciones.js` (ADR-012 `SUPERSEDED`, TD-009), hoy en `references/original-prototype/modulos-retirados/`. Los vigentes son `#uRec`, `#uRecA` y `#uRecGo` (`unificado.js`). `t10` y `t11` leen `rqBox`, `rqCss` y `rqDlg` solo como booleanos: no fallan, pero su aserción sobre recomendaciones quedó vacía. `t25` sí está al día: comprueba la **ausencia** de `#rqDlg`. Consecuencia: la cobertura que `testing-strategy.md` atribuye a t9–t11 para F-15 está caducada y **la suite no puede limitarse a reempaquetar los scripts viejos**.
4. **Las pruebas con jsdom** que menciona la documentación del 2026-12-03 **no se conservaron**.
5. **Sin línea base no hay equivalencia funcional.** Los seis criterios de `migration-strategy.md#criterios-de-equivalencia-funcional` se apoyan en «pasar los mismos escenarios».

## Flujo

```mermaid
flowchart TD
  A[npm test en tests/] --> B[Copia de trabajo del prototipo<br/>references/ no se toca]
  B --> C[Bloqueo de cdnjs y Google Fonts<br/>+ libs servidas localmente]
  C --> D[Datos ficticios rotulados · base limpia por contexto]
  D --> U[Unitarias: funciones puras en la página]
  D --> I[Integración: reserva ↔ ocupación ↔ perfil]
  D --> E[E2E: recorridos de user-flows]
  D --> R[Regresión: 15 escenarios mínimos]
  D --> X[Accesibilidad: axe-core]
  U & I & E & R & X --> P[Escritorio 1366 × 900 · iPhone 13]
  P --> S[Informe por caso + evidencia en specs/NNN-*/evidence/]
  P -.SKIP con motivo.-> K[Grupo «base compartida»:<br/>concurrencia y reglas de acceso]
```

## Requisitos funcionales

Ninguno está implementado. La columna «Código» indica el destino propuesto.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Proyecto de pruebas versionado con `package.json`, un **único comando** de pruebas y dependencias de **versión exacta** (sin `^` ni `~`), registradas con su versión en `docs/engineering/security.md` | TD-011; `.claude/rules/security.md`, `.claude/rules/testing.md` | `tests/package.json` |
| FR-002 | Ninguna ruta absoluta ni dependiente del directorio de una sesión: todas relativas a la raíz del repositorio. Corre en Windows, macOS y Linux | EVID (defecto de t1…t28); TD-011 | `tests/` |
| FR-003 | La suite corre sobre una **copia de trabajo** del prototipo, generada por el propio comando. `references/` nunca se modifica | CLAUDE.md «Restricciones críticas»; `.claude/rules/frontend.md` | `tests/fixtures/copia` |
| FR-004 | Herramientas: **Playwright (Chromium)** —la ya usada— y **`@axe-core/playwright`** para accesibilidad. No se introduce ninguna herramienta nueva ni se elige stack de producción | EVID; testing-strategy «Niveles de prueba (objetivo)» | `tests/package.json` |
| FR-005 | Niveles que **entran**: unitarias, integración, end‑to‑end, regresión y accesibilidad. Entra además la parte de **seguridad** hoy observable en el cliente (BR-008: ninguna vista de usuario muestra datos de terceros) | testing-strategy «Niveles»; SEC-01…SEC-04 | `tests/unit`, `integracion`, `e2e`, `regresion`, `a11y` |
| FR-006 | Núcleo obligatorio: los **15 escenarios de regresión mínimos**. Cada escenario tiene al menos una prueba automatizada y traza a los `TC` de su spec responsable; el mapa vive en [test-cases.md](test-cases.md) | S01 §23; testing-strategy «Escenarios de regresión mínimos» | `tests/regresion` |
| FR-007 | Pruebas unitarias de las funciones puras de reglas, ejecutadas **dentro de la página** con el orden de carga real: `stBase`, `stCell`, `rangeFree` y `validar` (`base.js`) y `xInd` (`modulos.js`), hoy **globales**; `estadoRango`, `motivoTipo`, `conjunto` y `alternativas` (`unificado.js`) y `facCanon` (`perfil-encuesta.js`), hoy **privadas** | Implementación; testing-strategy «Unitarias» | `tests/unit` |
| FR-008 | Para alcanzar las cinco funciones privadas, su módulo expone una superficie de solo lectura `window.CRAI_*`, siguiendo el precedente ya existente de `window.CRAI_FIN_RESERVA`, `window.CRAI_PERFIL_ENCUESTA` y `window.CRAI_EG`. Es un cambio en el módulo (no en la base) y **requiere instrucción del equipo CRAI** por tratarse de la versión estable protegida | Implementación; ADR-005; CLAUDE.md «Versión estable protegida» | `unificado.js`, `perfil-encuesta.js` (copia de trabajo) |
| FR-009 | Las validaciones se comprueban por **mensaje exacto** al usuario y los indicadores con **diferencia 0**, porque son los criterios 2 y 3 de equivalencia funcional | migration-strategy «Criterios de equivalencia funcional»; BR-010…BR-021, BR-056 | `tests/unit` |
| FR-010 | Toda prueba de interfaz corre en **escritorio 1366 × 900** y en **iPhone 13 emulado**, y afirma que no hay desplazamiento horizontal de la página ni errores de página | `.claude/rules/testing.md` | `tests/playwright.config` |
| FR-011 | **cdnjs y Google Fonts bloqueados.** Cuando la prueba necesita una librería externa se sirve desde copia local con la versión documentada: qrcodejs 1.0.0, SheetJS 0.18.5, jsPDF 2.5.1, jsPDF‑AutoTable 3.8.2 | `.claude/rules/testing.md`; security.md «Dependencias»; EVID (`t24`) | `tests/fixtures/bloqueo-red` |
| FR-012 | **Datos ficticios y rotulados**, creados por la propia prueba; nunca datos de la versión publicada ni datos personales reales. Cada prueba parte de una base limpia en su propio contexto | `.claude/rules/testing.md`; SEC-06; Q-019 | `tests/fixtures/datos` |
| FR-013 | Los casos **no reproducibles por `file://` con `localStorage` aislado** se agrupan aparte, se omiten con el motivo escrito y solo corren contra una base compartida (versión publicada o backend): concurrencia y reglas de acceso | ADR-003, ADR-004; testing-strategy «Concurrencia»; SEC-01, SEC-02 | `tests/compartida` |
| FR-014 | Los scripts históricos **se reescriben, no se reempaquetan**. Los que dependen de módulos retirados se reescriben con los selectores vigentes y se deja constancia de qué evidencia caducó | EVID; ADR-012, TD-009 | `tests/`; [test-cases.md](test-cases.md) |
| FR-015 | Inventario único de selectores por módulo, para que un cambio de interfaz se corrija en un solo lugar | Implementación | `tests/fixtures/selectores` |
| FR-016 | Una prueba comprueba el **orden de carga** de `index.html` y que cada envoltorio quedó aplicado, que es el riesgo R-05 | Implementación; R-05; `.claude/rules/architecture.md` | `tests/regresion` |
| FR-017 | La suite corre contra el prototipo **tal como está hoy**, sin esperar ADR-006; ninguna prueba supone un stack de producción | migration-strategy pasos 1 y 3 | `tests/` |
| FR-018 | El comando informa el resultado por caso, identifica cada prueba con el `NNN/TC-xxx` que automatiza y **falla** si algún caso del núcleo obligatorio falla. Una prueba que falla se reporta; no se ajusta para que pase | `.claude/rules/testing.md` | `tests/` |
| FR-019 | La evidencia nueva se guarda en `specs/NNN-*/evidence/` con script, fecha, entorno y resultado, y se cita en `docs/handoff/progress.md` | `.claude/rules/testing.md` «Recomendado»; CLAUDE.md «Tarea terminada» | `specs/*/evidence/` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Sin red: ninguna prueba depende de un CDN ni de un servicio externo | PROPOSED |
| NFR-002 | Reproducible: misma entrada, mismo resultado. El reloj se controla (`page.clock`) en los casos que dependen de la hora, como pide `005/test-cases.md` | PROPOSED |
| NFR-003 | Aislada: cada prueba crea y destruye su propio almacenamiento; el orden de ejecución no cambia el resultado | PROPOSED |
| NFR-004 | Privacidad: ni el código, ni los datos sembrados, ni las capturas de evidencia contienen datos personales reales | PROPOSED |
| NFR-005 | Mantenible: selectores centralizados (FR-015) y cada caso trazado a su `TC` (FR-018) | PROPOSED |
| NFR-006 | Tiempo total de ejecución aceptable | **PENDIENTE (sin Q asignada):** no hay fuente para una meta de tiempo |
| NFR-007 | Meta de cobertura | **PENDIENTE (sin Q asignada):** no existe ninguna cifra de cobertura acordada; no se inventa |
| NFR-008 | Ejecución continua (CI) en cada cambio | **PENDIENTE (sin Q asignada):** el repositorio no es un repositorio git y no hay servicio de CI decidido |

## Reglas de negocio aplicadas

La suite no crea reglas: las protege. Cada regla se verifica donde la define su spec responsable.

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-004 | Disponible solo si está libre **todo** el rango | FR-007 (`estadoRango`, `rangeFree`); `001/TC-011`, `002/TC-006` |
| BR-006 | *Lease* y rechazo del segundo que reserva | FR-013 (grupo de base compartida); `003/TC-010` |
| BR-008 | La vista pública nunca muestra quién reservó | FR-005; `003/TC-019`, `005/TC-024`, `002/TC-014` |
| BR-010…BR-021 | Mensajes exactos de las validaciones de reserva | FR-009; `003/TC-007` |
| BR-021 | Recomendaciones obligatorias con versión guardada | Escenario 10; `001/TC-016…TC-018` |
| BR-034 | Las inasistencias se procesan a mano, no automáticamente | Escenario 7; `005/TC-013`, `005/TC-015` |
| BR-040 | Códigos de barras de los computadores, 8 provisionales | Escenario 4 (equipos); `006/TC-002` |
| BR-056 | Fórmulas de CSAT, NPS y CES | FR-009; `009/TC-019…TC-021` |
| BR-059 | Perfil único sincronizado en los tres lugares | Escenario 12 (spec 015, sin redactar aún) |

## Dependencias con otros módulos

- **Todas las specs implementadas (001…016):** aportan los `TC` que la suite automatiza. Esta spec no redefine ningún caso: los cita como `NNN/TC-xxx`.
- **`references/verification-evidence/`:** insumo histórico de solo lectura (EVID).
- **FR-008** toca `unificado.js` y `perfil-encuesta.js` de la copia de trabajo: cualquier traslado a la versión estable exige instrucción del CRAI.
- **`docs/engineering/testing-strategy.md`** es el documento responsable de los niveles y de los escenarios mínimos; esta spec los implementa y no los redefine.

## Fuera de alcance

- **Validación y autorización en el servidor** → spec [023-server-side-validation](../023-server-side-validation/spec.md) (SEC-01, SEC-02, TD-006, R-01). Aquí solo se documenta que `003/TC-021` y `010/TC-028` confirman el hueco.
- **Única fuente de verdad de catálogos** → spec [021-catalog-single-source](../021-catalog-single-source/spec.md) (TD-001, Q-020).
- **Elección de stack, runner de producción y CI institucional** → **ADR-006**.
- **Pruebas de usabilidad con personas** (5 estudiantes y 2 personas del CRAI): no son automatizables y siguen `PROPOSED` en testing-strategy «Usabilidad».
- **Pruebas de carga y de integraciones reales** (SSO, SMTP, Graph, PostgreSQL): sin credenciales ni autorización no se prueban (spec 020, Q-007).
- **Suite extendida obligatoria:** las ampliaciones que proponen las specs 005, 006, 008, 009, 010, 011 y 012 se listan en [test-cases.md](test-cases.md) como propuesta, no como núcleo.

## Supuestos

- **A1.** El `package.json` vive en `tests/`, no en la raíz: un `package.json` raíz se leería como elección de stack del producto, que está pendiente (ADR-006). Decisión menor y reversible.
- **A2.** El nivel «unitario» se ejecuta dentro de la página, sobre los scripts reales y en su orden de carga, en lugar de reintroducir jsdom: `base.js` y `modulos.js` **no** están envueltos en un IIFE, así que sus funciones son globales y alcanzables. Evita elegir una herramienta nueva.
- **A3.** El runner es el de Playwright, por ser parte de la misma herramienta ya usada y por traer los dos perfiles de dispositivo que exige FR-010. La versión exacta se fija al instalar y se registra entonces (no se inventa aquí).
- **A4.** La copia de trabajo se genera en un directorio ignorado por el control de versiones; no se versionan copias del prototipo.
- **A5.** Mientras Q-025 (festivos) siga abierta, las pruebas que dependan de la fecha fijan el día con el reloj controlado y no asumen festivos.

## Preguntas abiertas de esta spec

- **PENDIENTE (sin Q asignada):** ¿hay meta de cobertura y de tiempo de ejecución? (NFR-006, NFR-007).
- **PENDIENTE (sin Q asignada):** ¿dónde corre la suite de forma continua, si el paquete no es un repositorio git ni hay CI? (NFR-008).
- **PENDIENTE (sin Q asignada):** ¿quién mantiene la suite y la actualiza cuando cambia un selector?
- **PENDIENTE (sin Q asignada):** ¿se autoriza el entorno de base compartida para los casos de concurrencia (versión publicada con datos ficticios o backend de pruebas)? Hoy FR-013 los deja omitidos.
- **PENDIENTE (sin Q asignada):** ¿se aprueba exponer `window.CRAI_*` en `unificado.js` y `perfil-encuesta.js` para poder probar las funciones privadas (FR-008)?
- Ya registradas y pertinentes: **Q-019** (datos de la versión publicada), **Q-025** (festivos), **Q-001** (la spec 001 puede cambiar y con ella sus `TC`), **ADR-006**.
