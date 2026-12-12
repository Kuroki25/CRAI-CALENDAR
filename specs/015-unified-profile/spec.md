# Spec 015 · Perfil único sincronizado del usuario

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo (2026-12-04): plataforma estable, demo, prototipo unificado y paquete |
| Verificación | VERIFIED (prototipo) para los AC marcados en [acceptance-criteria.md](acceptance-criteria.md), con los scripts t19, t20, t21, t26 y t27. Sin pruebas con usuarios |
| Aprobación | PDR-013, PDR-018 y PDR-020 (APPROVED, 2026-12-04). La lista de programas **debe validarse con el catálogo institucional vigente** (Q-020) |
| Fuente | `references/source-documents/08-perfiles-encuesta-general.txt` (S08) y `11-perfiles-mis-datos.txt` (S11); CONV-2026-12-04 para el formulario de reserva (PDR-020) |
| Código | `references/original-prototype/prototipo-unificado/js/perfil-encuesta.js` (361 líneas; estilos `pf-` y `pr-` inyectados por el módulo en `<style id="pfCss">`) |
| Funcionalidad | F-18 de [../../docs/product/project-status.md](../../docs/product/project-status.md) |

## Principio

**Un solo perfil, un solo campo según el tipo de usuario, un solo lugar donde vive el dato**: nunca se pide dos veces lo que el usuario ya dijo (BR-059; ux-guidelines, principio 5 «Nunca empezar de cero»; constitución, art. 10).

## Problema

AS-IS, antes del 2026-12-04:

- El formulario de reserva y «Mis datos» pedían **«Programa académico o dependencia»** en un **campo de texto libre** (`#pProg` y `input[name=programa]` en `base.js`), sin relación con el tipo de usuario. En otras pantallas se ofrecía una lista de 75 programas que tampoco correspondía al tipo. Problema de usabilidad **U-03** (`docs/design/ux-guidelines.md`).
- El mensaje de error era genérico: «Indica tu programa académico o dependencia.» (`validar`, `base.js`).
- «Recordar mis datos» ejecutaba `S.db.doc('perfiles/'+S.uid).set({...p, actualizado})` con solo cinco campos, de modo que **sobrescribía el perfil completo y borraba `facultad`, `dependencia`, `nivelPrograma`, `semestre` y `tipoVisitante`**. Problema **U-04**: una sincronización mal hecha destruía datos ya guardados.
- Tres lugares (reserva, «Mis datos» y encuestas) escribían el mismo documento `perfiles/{uid}` con formas distintas.

TO-BE: un módulo envuelve los tres lugares, muestra **un solo campo obligatorio** elegido de una lista cerrada según el tipo, y guarda el perfil sin perder lo que no está en el formulario.

```mermaid
flowchart LR
  subgraph ASIS["AS-IS"]
    A1[Formulario de reserva<br/>texto libre #pProg] --> P0[(perfiles/uid)]
    A2[Mis datos<br/>texto libre] --> P0
    A3[Encuesta general<br/>bloque propio] --> P0
    A1 -. set con 5 campos<br/>borra facultad y dependencia .-> P0
  end
  subgraph TOBE["TO-BE (implementado)"]
    T[Tipo de usuario] --> C{campoDe}
    C -->|Estudiante, Egresado| PR[programa + semestre opcional]
    C -->|Profesor, Investigador| FA[facultad / Instituto de Idiomas]
    C -->|Administrativo| DE[dependencia]
    C -->|Invitado| VI[tipoVisitante]
    PR --> U[(perfiles/uid<br/>un solo dato de perfil)]
    FA --> U
    DE --> U
    VI --> U
    U --> M1[Mis datos · misDatos]
    U --> M2[Encuestas · introPerfil]
    U --> M3[Reserva · campoReserva]
  end
```

Capturas del TO-BE: `references/screenshots/estado-actual/mis-datos-estudiante.png`, `formulario-reserva-estudiante.png` y `formulario-reserva-profesor-error.png` (datos ficticios).

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Existe **un solo** documento de perfil por usuario, `perfiles/{uid}`, que precarga los tres lugares donde se pide el dato. No hay copias por módulo | BR-059 | `S.perfil`, `S.db.doc('perfiles/'+S.uid)` |
| FR-002 | El tipo de usuario es obligatorio y determina **un único** campo de perfil: Estudiante y Egresado → programa; Profesor e Investigador → facultad; Administrativo → dependencia; Invitado → tipo de visitante. «Primero se selecciona el tipo de usuario y después aparece el campo correspondiente» | BR-012; S08 §1 y S11 | `CAT.camposPorTipo`, `CAMPO`, `campoDe` |
| FR-003 | Ese campo se elige de una **lista cerrada**; no se acepta texto libre. Los mensajes son «Elige tu programa académico de la lista.», «Selecciona tu facultad o el Instituto de Idiomas.», «Elige tu dependencia de la lista.», «Selecciona el tipo de visitante.» y «Selecciona tu tipo de usuario.» | BR-012 | `campoHTML`, validación de `misDatos` y de `introPerfil` |
| FR-004 | «Mis datos» (en «Mis reservas») usa el campo dinámico en lugar del texto libre de la base, con la ayuda por tipo y el aviso de privacidad «Se usan para completar tus reservas. Solo el equipo CRAI puede verlos.» | PDR-018, S11 | `misDatos`, reemplazo de `renderPerfilForm`, `AYUDA_TIPO` |
| FR-005 | El bloque «Antes de comenzar» de la encuesta general usa el mismo campo, con los tipos como chips de radio y el perfil guardado con su versión (`perfilVersion:'2026-12'`) | PDR-013, S08 | `introPerfil`, envoltorio de `xEncIntro`, `usaPerfil` |
| FR-006 | El formulario de reserva usa el mismo campo: oculta la etiqueta de `#pProg`, inserta `#prDin` y mantiene `#pProg` sincronizado con el valor elegido para que la validación de la base siga funcionando | PDR-020 | `campoReserva`, `prIds`, `valorDin`, `sync`, envoltorio de `openDrawer` |
| FR-007 | En la reserva, el mensaje genérico «Indica tu programa académico o dependencia.» se reemplaza por el mensaje del campo que corresponde al tipo, y el combobox se marca con `.bad` | BR-012 | envoltorio de `validar` |
| FR-008 | La reserva guarda el dato **estructurado** en `datos`: `perfilCampo` y, según el caso, `nivelPrograma`, `facultad`, `semestre`, `dependencia` o `tipoVisitante` | PDR-020; Implementación | `datosDin`, `dinReserva`, envoltorio de `putItem` |
| FR-009 | Con «Recordar mis datos» marcada, la reserva actualiza el perfil **conservando** los datos que no están en el formulario y sin borrar el campo del tipo vigente (corrige U-04) | BR-059; U-04 | envoltorio de `crearReserva`, `CLAVES_PERFIL` |
| FR-010 | Al cambiar de tipo de usuario se **borra el dato del tipo anterior** (`programa`, `nivelPrograma`, `facultad`, `dependencia`, `tipoVisitante`, `semestre`) antes de escribir el nuevo, en los tres lugares. Es deliberado: evita arrastrar un programa cuando la persona pasa a ser profesor | BR-059 | `CLAVES_PERFIL` en `misDatos`, `introPerfil` y el envoltorio de `crearReserva` |
| FR-011 | Programa y dependencia se eligen con un **combobox con búsqueda**: `role=combobox` y `role=listbox`, filtrado por palabras sin tildes, encabezados de grupo, flechas, Enter y Esc, y `.bad` cuando el valor escrito no está en la lista. Sin resultados: «No encontramos «…». Revisa la escritura o prueba con otra palabra.» | S08; Implementación | `comboHTML`, `combo`, `norm` |
| FR-012 | Facultad y tipo de visitante se eligen con un `<select>` (6 y 1 opción); no usan combobox | Implementación | `campoHTML` (`#pfFac`, `#pfVis`) |
| FR-013 | Si el valor guardado no está en la lista vigente, «Mis datos» lo muestra como «Dato anterior: «…». Elige la opción equivalente de la lista.» y no lo da por válido | Implementación (U-03) | `datoAnterior`, `previoMD`, `.pf-ant` |
| FR-014 | Catálogos de perfil: **98** programas en 4 niveles (Pregrado y tecnologías 42, Especializaciones 42, Maestrías 12, Doctorados 2), **6** facultades (incluye Bienestar Universitario e Instituto de Idiomas), **29** dependencias y **1** tipo de visitante («Visitante») | S08 §2 a §5; business-rules «Catálogos de perfil» | `CAT` en `perfil-encuesta.js`; `datos/catalogos-encuesta.json` |
| FR-015 | Con programa elegido se derivan `nivelPrograma` y, si el catálogo lo permite, `facultad`; `semestre` es opcional (1 a 12) | S08; Implementación | `nivelDe`, `facCanon`, `xFac`, `#pfSem` / `#prSem` |
| FR-016 | Los nombres de facultad de registros anteriores se llevan a una de las 6 vigentes para poder compararlos | PDR-019; Implementación | `facCanon`, `facDe` |
| FR-017 | «Mis datos» no se repinta mientras el usuario escribe y se actualiza solo si el perfil cambió (firma del contenido) | Implementación | `firmaMD`, `dataset.sig`, `dataset.sucio`, envoltorio de `renderMis` |
| FR-018 | Un tipo de usuario del catálogo que no esté en `camposPorTipo` aparece en «Mis datos» **sin** campo de perfil. Los seis tipos actuales sí están mapeados | Implementación | `tipos`, `campoDe` (devuelve `''`) |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Accesibilidad WCAG 2.1 AA: `role=combobox`/`listbox`, `aria-expanded`, `aria-controls`, `aria-describedby`, `aria-activedescendant`, `aria-selected`, `aria-live="polite"` en `#pfDin` y `#prDin`, `role=radiogroup` en los chips y manejo de flechas, Enter y Esc | IMPLEMENTED. Auditoría automática PENDING |
| NFR-002 | Celular: una sola columna bajo 640 px y listbox de 240 px de alto; sin desplazamiento horizontal | VERIFIED (prototipo): t19 (iPhone 13) |
| NFR-003 | Privacidad (Ley 1581; constitución art. 7): se pide **solo** el dato del perfil que corresponde; el perfil lo lee su dueño o el equipo CRAI (`perfiles/{self}` con acceso `interact`); el panel agregado no muestra datos personales | IMPLEMENTED en el cliente. Validación en el servidor PENDING |
| NFR-004 | Todo dato interpolado pasa por `esc()` | IMPLEMENTED |
| NFR-005 | Identidad: tokens `--vino`, `--vino-soft`, `--line`, `--muted`, `--rojo` y prefijos `pf-` y `pr-` | IMPLEMENTED, con una excepción: `.pf-ant` usa el literal `#8A5A00` en lugar de un token |
| NFR-006 | Se extiende por envoltura, sin modificar `base.js` ni `modulos.js` (ADR-005) | IMPLEMENTED |
| NFR-007 | Catálogos administrables, no escritos en el código (constitución art. 10) | **NO CUMPLE**: ADR-009 y TD-001. Se resuelve en `specs/021-catalog-single-source/` |
| NFR-008 | La obligatoriedad del campo de perfil debe validarse también en el servidor | PENDING ([../../docs/engineering/security.md](../../docs/engineering/security.md)) |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-012 | Campo de perfil obligatorio según el tipo, elegido de una lista; sin texto libre | `campoDe` + validación en `misDatos`, `introPerfil` y el envoltorio de `validar` |
| BR-059 | Un solo perfil sincronizado entre los tres lugares; al cambiar de tipo se borra el dato anterior | `CLAVES_PERFIL` y los tres puntos de escritura de `perfiles/{uid}` |
| BR-010, BR-011 | Nombre, identificación, correo y tipo de usuario; identificación sin puntos | `base.js` (`validar`, `input[data-ident]`); esta spec solo agrega el campo de perfil |
| BR-008 | Ninguna vista pública muestra datos de otra persona | No se exponen perfiles ajenos en ninguna vista de usuario |

Las reglas completas están en [../../docs/product/business-rules.md](../../docs/product/business-rules.md); aquí no se copian.

## Dependencias con otros módulos

Todas por envoltura, en el orden de carga declarado en `index.html` (`perfil-encuesta.js` va después de `fin-reserva.js` y antes de `enc-general-def.js`; R-05):

- `renderPerfilForm` (reemplazado por `misDatos`) y `renderMis` (repintado condicional);
- `openDrawer` (inserta `#prDin`), `validar` (mensaje por campo), `putItem` y `crearReserva` (dato estructurado y perfil);
- `xEncIntro` (bloque «Antes de comenzar»), `xFiltrosHTML`, `xBindFiltros`, `xRange` y `xPDF` (filtros e informes con los catálogos vigentes);
- `xFac` y la colección `programas` de `modulos.js` para derivar la facultad desde el programa.

## Fuera de alcance

Se citan, no se duplican:

- Las demás validaciones de la reserva (BR-010, BR-011, BR-013 a BR-020) → [../003-reservation-booking/spec.md](../003-reservation-booking/spec.md).
- El motor de encuestas → [../009-survey-engine/spec.md](../009-survey-engine/spec.md); la encuesta general y su panel de resultados → `specs/014-general-survey/`; la encuesta de experiencia por reserva → [../013-reservation-experience-survey/spec.md](../013-reservation-experience-survey/spec.md).
- Los filtros de informes, indicadores y PDF construidos con estos catálogos (`xFiltrosHTML`, `xRange`, `xPDF`, `selProgramas`, `selFacultades`) → [../012-experience-reports/spec.md](../012-experience-reports/spec.md).
- La migración de los catálogos a colecciones administrables → `specs/021-catalog-single-source/` (TD-001, ADR-009, Q-020).
- La pestaña «Usuarios y caracterización» y la administración de `programas` → [../007-administration-catalog/spec.md](../007-administration-catalog/spec.md).

## Supuestos

- **A1.** Los seis tipos de usuario del catálogo cubren hoy todo el mapa `camposPorTipo`; si administración crea otro tipo, queda sin campo de perfil (FR-018) hasta que el mapa sea administrable.
- **A2.** «Visitante» es el único tipo de visitante entregado por la usuaria (S08); el campo se deja como `<select>` por si la lista crece.
- **A3.** La versión del perfil de la encuesta (`perfilVersion:'2026-12'`) identifica los registros creados con este modelo; los anteriores se conservan como «Registro anterior» (ADR-011).
- **A4.** El borrado del dato del tipo anterior no afecta el histórico: las respuestas y las reservas ya guardadas conservan su propio `perfil` o `datos`.
- **A5.** Cuando S08 declara una cantidad distinta de la que enumera, manda la lista enumerada: el módulo cargó los **98** programas y las **29** dependencias que el documento lista, no los rótulos «136 opciones únicas» y «25 opciones únicas» de sus encabezados.

## Preguntas abiertas de esta spec

- **Q-020** (prioridad para cerrar la spec): ¿cuál es la lista institucional de programas, los 98 de la usuaria —que ella misma pide validar— o los 75 de la colección `programas`? Bloquea NFR-007 y `specs/021-catalog-single-source/`.
- **Q-004:** no existe la relación programa → facultad. Verificado: los 75 documentos de `programas` tienen `facultad: ""`, así que `xFac` no deduce nada y la facultad del estudiante **no** se puede inferir de su programa.
- **Q-019 / SEC-06:** hay datos personales reales en los perfiles de la base del entorno de artefactos; hay que decidir qué se hace con ellos antes de migrar.
- **PENDIENTE (sin Q asignada):** `camposPorTipo` está escrito en el código; un tipo de usuario nuevo creado en administración queda sin campo de perfil obligatorio (FR-018). ¿El mapa tipo → campo debe ser administrable junto con los catálogos?
- **PENDIENTE (sin Q asignada):** BR-012 registra tres mensajes; el código tiene además «Selecciona el tipo de visitante.» y «Selecciona tu tipo de usuario.».
- **PENDIENTE (sin Q asignada):** S08 rotula «136 opciones únicas» de programas y «25 opciones únicas» de dependencias, pero enumera 98 y 29, que son las implementadas (A5). Conviene confirmarlo con la usuaria al validar Q-020.
