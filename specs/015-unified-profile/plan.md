# Spec 015 · Plan técnico

> Describe **cómo se implementó** en el prototipo (2026-12-04) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Un solo módulo, `perfil-encuesta.js`, que envuelve los tres lugares donde se pedía el dato de perfil, **sin modificar** `base.js` ni `modulos.js` (ADR-005, NFR-006). Los estilos `pf-` y `pr-` se inyectan en `<style id="pfCss">` desde el propio módulo.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Catálogos | Objeto `CAT` incrustado en el módulo, copia de `datos/catalogos-encuesta.json`: `programas` (4 grupos), `dependencias`, `facultades`, `tiposVisitante` y `camposPorTipo` (ADR-009) | FR-014 |
| Mapa tipo → campo | `CAMPO` normaliza los nombres de `camposPorTipo` sin tildes y `campoDe(tipoId)` resuelve desde el id del tipo, para que el mapa no dependa de la tilde ni de la mayúscula | FR-002, FR-018 |
| Campo dinámico | `campoHTML(campo, p)` devuelve combobox (programa, dependencia) o `<select>` (facultad, tipo de visitante) y, para programa, el `semestre` opcional | FR-003, FR-011, FR-012, FR-015 |
| Combobox | `comboHTML` + `combo`: ARIA completo, filtrado por palabras con `norm` (sin tildes), encabezados `.pf-g`, teclado, `blur` que normaliza el texto al valor exacto y `dataset.val` como **única** fuente del valor aceptado | FR-011, NFR-001 |
| «Mis datos» | `renderPerfilForm` se **reemplaza** por `misDatos` (no se envuelve: la base no aporta nada reutilizable). Firma `dataset.sig` + `dataset.sucio` para no repintar sobre lo que el usuario escribe | FR-004, FR-013, FR-017 |
| Encuesta general | Envoltorio de `xEncIntro`: si `usaPerfil(e)` (encuesta con `perfilDinamico` o `enc-general`), pinta `introPerfil`; si no, delega en el original | FR-005 |
| Formulario de reserva | `campoReserva` oculta la etiqueta de `#pProg`, inserta `#prDin` tras ella, renombra los ids `pf*` a `pr*` con `prIds` y mantiene `#pProg` sincronizado (`sync`) para que `validar` de la base siga operando sin tocarla | FR-006, FR-007 |
| Dato estructurado | `datosDin` arma `{perfilCampo, nivelPrograma, facultad, semestre, dependencia, tipoVisitante}`; `dinReserva` lo pasa al envoltorio de `putItem` | FR-008 |
| Corrección de U-04 | El envoltorio de `crearReserva` captura `prev = {...S.perfil}` y la casilla `#pSave` **antes** de llamar al original; después vuelve a escribir `perfiles/{uid}` partiendo de `prev`, borrando solo `CLAVES_PERFIL` y agregando el campo vigente. Así el `set` de cinco campos de la base deja de borrar facultad o dependencia | FR-009, FR-010 |
| Borrado del tipo anterior | `CLAVES_PERFIL` se elimina del objeto base en los tres puntos de escritura antes de agregar el dato nuevo | FR-010 |
| Compatibilidad histórica | `facCanon` lleva nombres cortos o antiguos a una de las 6 facultades; `previoMD` y `datoAnterior` detectan el valor que ya no está en la lista y lo muestran como «Dato anterior» | FR-013, FR-016 |

## Riesgos y deuda

- **TD-001 / ADR-009 (centro de los pendientes):** los catálogos están incrustados en el código y **duplican** la colección `programas` (75 documentos) y `FACS` (4 facultades) de `modulos.js`. Administración no puede editarlos y los conteos no coinciden (98 frente a 75; 6 frente a 4). Contradice «los catálogos son datos administrables, no código». Se resuelve en `specs/021-catalog-single-source/`, que depende de **Q-020**.
- **Q-004:** la relación programa → facultad no existe. Los 75 documentos de `programas` tienen `facultad: ""`, por lo que `xFac` devuelve vacío y la facultad del estudiante queda sin dato.
- **R-05 / TD-003:** el módulo depende del orden de carga y de que `openDrawer`, `validar`, `putItem`, `crearReserva`, `renderMis`, `renderPerfilForm` y `xEncIntro` existan; todo se protege con `typeof … === 'function'` y try/catch.
- **TD-002:** plantillas `innerHTML` sin componentes reutilizables; el combobox se repinta completo en cada filtrado.
- **SEC-06 / Q-019:** los perfiles de la base del entorno de artefactos contienen datos personales reales.
- **Hallazgo sin TD asignada:** el id `pfE` se usa dos veces en el mismo archivo, como contenedor de errores de «Mis datos» (`<div id="pfE">`) y como selector de encuesta del panel (`<select id="pfE">`). Hoy no colisionan porque viven en vistas distintas y las consultas de «Mis datos» están limitadas al formulario.
- **Hallazgo sin TD asignada:** `marca(n, q)` recibe las palabras buscadas pero devuelve el nombre escapado sin resaltarlas: el resalte del texto coincidente no está implementado.
- **NFR-005:** `.pf-ant` usa el color literal `#8A5A00`, sin token del sistema de diseño.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-010 en adelante.

1. Aprobación del CRAI de esta spec y validación de la lista de 98 programas con el catálogo institucional (Q-020).
2. Única fuente de verdad de los tres catálogos y retiro de las copias del código (`specs/021-catalog-single-source/`, TD-001, ADR-009).
3. Decisión sobre la relación programa → facultad (Q-004).
4. Decisión sobre los datos personales de la base del entorno de artefactos (Q-019, SEC-06).
5. Verificación de los AC sin evidencia y auditoría de accesibilidad del combobox.
6. Validación del campo de perfil en el servidor (NFR-008).
