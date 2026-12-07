# Spec 022 · Plan técnico

> Enfoque **propuesto**: nada de esto existe (TD-011). No elige el stack de producción (ADR-006) ni cambia la base del prototipo (ADR-005).

## Enfoque propuesto

Un proyecto de pruebas autocontenido en `tests/`, que copia el prototipo, lo sirve o lo abre por `file://`, lo ejerce con Playwright y guarda la evidencia junto a la spec que verifica.

```
tests/
  package.json          comando único + dependencias con versión exacta
  playwright.config.*   dos proyectos: escritorio 1366 × 900 e iPhone 13
  fixtures/
    copia.*             copia references/original-prototype/… → .work/ (ignorada)
    bloqueo-red.*       aborta cdnjs y Google Fonts; sirve qrcodejs 1.0.0, SheetJS 0.18.5,
                        jsPDF 2.5.1 y AutoTable 3.8.2 desde copia local
    datos.*             siembra datos ficticios rotulados; base limpia por contexto
    selectores.*        inventario único de selectores por módulo
  unit/ integracion/ e2e/ regresion/ a11y/   niveles (FR-005)
  compartida/           casos que exigen base compartida: omitidos con motivo (FR-013)
```

| Pieza | Decisión | Requisitos |
|---|---|---|
| Ubicación del proyecto | `tests/package.json` y no uno en la raíz: un `package.json` raíz se leería como elección de stack (ADR-006) | FR-001; A1 |
| Dependencias | `playwright` (o su runner) y `@axe-core/playwright`, con versión exacta fijada al instalar y registrada en `docs/engineering/security.md`. Ninguna herramienta nueva | FR-001, FR-004 |
| Copia de trabajo | El comando copia `references/original-prototype/paquete-CRAI-Reserva-UAO/` y `prototipo-unificado/` a un directorio ignorado. `references/` es de solo lectura | FR-003, NFR-003 |
| Entornos | `plataforma/` y `demo/` por `file://`; `prototipo-unificado/` por servidor local, como ya hacían t1–t5, t8 y t13 | FR-002, FR-017 |
| Perfiles de dispositivo | Dos proyectos del runner: escritorio 1366 × 900 e iPhone 13 emulado, con la aserción de no desplazamiento horizontal como utilidad compartida | FR-010, NFR-005 |
| Red | Interceptor único que aborta `googleapis|gstatic|cdnjs` y, cuando la prueba lo requiere, responde con la librería local (patrón de `t24.js`) | FR-011, NFR-001 |
| Datos | Sembrado ficticio rotulado por `claude.use('db')`; nunca lectura de la versión publicada (Q-019, SEC-06) | FR-012, NFR-004 |
| Unitarias | Ejecutadas con `page.evaluate` sobre la página cargada con el orden real. `stBase`, `stCell`, `rangeFree`, `validar` y `xInd` son globales; `estadoRango`, `motivoTipo`, `conjunto`, `alternativas` y `facCanon` son privadas de su IIFE y necesitan FR-008 | FR-007, FR-009; A2 |
| Superficie de prueba | `window.CRAI_UNIFICADO` y la ampliación de `window.CRAI_PERFIL_ENCUESTA`, siguiendo el precedente de `window.CRAI_FIN_RESERVA` y `window.CRAI_EG`. Solo lectura, sin lógica nueva | FR-008 |
| Núcleo obligatorio | Un archivo por escenario mínimo (1…15), cada uno citando los `NNN/TC-xxx` que automatiza (mapa en [test-cases.md](test-cases.md)) | FR-006, FR-018 |
| Concurrencia | Grupo `compartida/`, omitido con motivo escrito. Acotación propuesta: (a) prueba de dos contextos contra una base compartida autorizada; (b) mientras no exista, prueba del *lease* en una sola página forzando `holder` ajeno, como `003/TC-011` | FR-013 |
| Accesibilidad | `@axe-core/playwright` por pantalla más recorrido de teclado; cubre `001/TC-022`, `002/TC-019`, `004/TC-015`, `010/TC-029` | FR-005 |
| Orden de carga | Prueba que compara el orden de `<script>` de `index.html` con el documentado y verifica que los envoltorios quedaron aplicados (R-05) | FR-016 |
| Evidencia | `specs/NNN-*/evidence/` con script, fecha, entorno y resultado; cita en `docs/handoff/progress.md` | FR-019 |
| Scripts históricos | Insumo, no producto: se reescriben. `t9` queda **marcado como caducado** (selectores de `recomendaciones.js`); `t10`, `t11` y el tramo de encuesta de `t12` pierden su aserción | FR-014 |

## Riesgos y deuda

- **TD-011** es la deuda que esta spec cierra; **R-05** es el riesgo que su escenario de orden de carga mitiga.
- **TD-009:** `LEEME.md` del paquete todavía describe `recomendaciones.js`; la suite no debe tomarlo como referencia (ver `001/T-018`).
- **TD-004:** `horario()` sustituye temporalmente `filtrados`; una prueba que corra en paralelo sobre la misma página puede leer un estado intermedio. Las pruebas de grilla se mantienen secuenciales dentro de su archivo.
- **TD-001:** tres fuentes de facultades conviven (`FACS`, `CAT.facultades`, `programas`); las unitarias de `facCanon` fijan el comportamiento actual, no el deseado (spec 021, Q-020).
- **Q-001:** si la spec 001 cambia con la §11+ de S05, cambian sus `TC` y, con ellos, el núcleo.
- **Riesgo propio:** una suite escrita sobre el prototipo puede congelar defectos conocidos. Los casos que documentan un defecto (`012/TC-015` por Q-017, `003/TC-021` por SEC-02) se marcan como «comportamiento actual» y no como esperado.
- **Riesgo propio:** FR-008 modifica dos módulos de la copia de trabajo. Si el CRAI no autoriza llevarlo a la versión estable, cinco funciones puras quedan sin prueba unitaria y `001/TC-011`, `001/TC-012` y `012/TC-008` no se pueden automatizar al nivel unitario.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md). Lo que no depende de esta spec:

1. Aprobación del CRAI para crear el proyecto de pruebas (prioridad 3 de `CLAUDE.md`).
2. Respuesta a las cinco preguntas marcadas `PENDIENTE (sin Q asignada)` en [spec.md](spec.md): cobertura, tiempo, CI, mantenimiento, base compartida y superficie `window.CRAI_*`.
3. Specs 014, 015 y 016 redactadas: el escenario 12 (perfil, BR-059) no tiene todavía `TC` que citar.
4. ADR-006 solo para el paso 4 de la migración; la suite no lo espera (FR-017).
