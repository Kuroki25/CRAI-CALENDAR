# Spec 015 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://`, con Playwright (Chromium), CDN y fuentes bloqueadas (`googleapis|gstatic|cdnjs`), escritorio de 1366 × 900 e iPhone 13 emulado. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogos reales de perfil y datos **ficticios** para las personas (por ejemplo «Ana Prueba», identificación `123456`). Nunca datos personales reales (SEC-06).
>
> **Selectores reales** verificados por grep en `js/perfil-encuesta.js` y `js/base.js`:
> - «Mis datos»: `#misdatos`, `#pf`, `#pfT`, `#pfDin`, `#pfE` (contenedor de errores), `#pf [type=submit]`;
> - campo dinámico: `#pfProg`, `#pfProg-lb`, `#pfSem`, `#pfFac`, `#pfDep`, `#pfDep-lb`, `#pfVis`;
> - encuesta general: `#xin`, `#xie`, `[name=pfTipo]`, `#xiS`, `#xiL`, `#xiGo`;
> - formulario de reserva: `#drawer`, `#pTipo`, `#pProg`, `#pSave`, `#pLey`, `#rMot`, `#rgo`, `#rerr`, `#dx`, `#prDin`, `#prProg`, `#prSem`, `#prFac`, `#prDep`, `#prVis`;
> - clases del componente: `.pf-cb`, `.pf-cb.bad`, `.pf-lb`, `[role=option]`, `.pf-g`, `.pf-none`, `.pf-dyn`, `.pf-chips`, `.pf-ant`, `.pr-din`, `.pr-dyn`; estilos en `style#pfCss`.
>
> Para llegar al formulario de reserva por el flujo unificado se usan los selectores de la spec 001 (`#ufTipo`, `.u-go`, `[data-exp]`, `[data-sel]`, `#uSbGo`, `#uRecA`, `#uRecGo`).

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Abrir `#mis-reservas`; en `#pfT` elegir «Profesor» | `#pfDin` contiene «Facultad / Instituto de Idiomas *»; `#pfFac` tiene 6 opciones además de «Selecciona»; no existe `#pfProg` | t19 |
| TC-002 | AC-002 | Con «Profesor» y `#pfFac` vacío, pulsar `#pf [type=submit]` | `#pfE` dice «Selecciona tu facultad o el Instituto de Idiomas.»; `S.perfil.facultad` no cambia | t19 |
| TC-003 | AC-003 | Elegir «Administrativo»; escribir `vicerr acad` en `#pfDep`; leer `#pfDep-lb [role=option]`; pulsar flecha abajo y Enter | Solo aparecen dependencias que contienen «vicerr» y «acad»; al elegir, `#pfDep` queda con `dataset.val` igual al nombre completo | t19 |
| TC-004 | AC-004 | Guardar como «Profesor» con facultad; cambiar a «Administrativo», elegir dependencia y guardar; leer `S.perfil` | `S.perfil` tiene `dependencia` con valor y `facultad`, `programa`, `nivelPrograma`, `semestre` y `tipoVisitante` ausentes o vacíos | t19 |
| TC-005 | AC-005 | Elegir «Estudiante»; buscar `ing datos` en `#pfProg`; flecha abajo y Enter; escribir `4` en `#pfSem`; guardar | `S.perfil.programa` es el nombre completo del programa; `nivelPrograma` = «Pregrado y tecnologías»; `semestre` = `4` | t19 |
| TC-006 | AC-006 | Recargar la página; abrir `#mis-reservas` | `#pfT` muestra el tipo guardado y `#pfProg` (o el campo correspondiente) su valor | t19 |
| TC-007 | AC-007 | Escribir en `perfiles/{uid}` (dato ficticio) `tipoUsuarioId:'t-col'`, `dependencia:''`, `programa:'Oficina de compras'`; abrir `#mis-reservas` | `#pfDin` incluye `.pf-ant` con «Dato anterior: «Oficina de compras». Elige la opción equivalente de la lista.»; `#pfDep` sin `dataset.val` | t20 |
| TC-008 | AC-008 | Con un perfil guardado, abrir el formulario de reserva (flujo unificado o `openDrawer`) | `#prDin` existe con el campo del tipo guardado; la etiqueta que contiene `#pProg` tiene `hidden`; `#pProg.value` es igual al valor del campo dinámico | t19, t20, t26 |
| TC-009 | AC-009 | En el formulario, elegir «Profesor» en `#pTipo`, dejar `#prFac` vacío, elegir `#rMot`, marcar `#pLey` y pulsar `#rgo` | `#rerr` dice «Selecciona tu facultad o el Instituto de Idiomas.»; `#prDin .pf-cb` recibe `.bad` cuando el campo es un combobox; no se crea ninguna reserva | t26 |
| TC-010 | AC-010, AC-011 | Elegir `#prFac`, confirmar con `#rgo` (y `#pSave` marcada); leer la última reserva de `S.mis` y `S.perfil` | `datos.perfilCampo = 'facultad'` y `datos.facultad` con el nombre elegido; `S.perfil.facultad` igual y `S.perfil.programa` vacío | t26, t27 |
| TC-011 | AC-012 | Tras confirmar, ir a `#mis-reservas` | `#pfT` y `#pfFac` muestran el tipo y la facultad usados en la reserva | t26 |
| TC-012 | AC-013 | Abrir otra reserva; elegir «Administrativo» y buscar `registro` en `#prDep`; después «Estudiante» y buscar `arquitectura` en `#prProg` | El valor elegido queda en `dataset.val` y `#pProg` se sincroniza con él en cada cambio | t26 |
| TC-013 | AC-014, AC-015 | Abrir `#encuesta-enc-general`; cambiar los chips `[name=pfTipo]` entre Estudiante, Profesor, Invitado y Administrativo; intentar `#xiGo` sin dependencia; elegir la dependencia y comenzar | Al cambiar de chip el campo cambia y el valor anterior queda vacío; `#xie` dice «Elige tu dependencia de la lista.»; la respuesta guardada tiene `perfilVersion: '2026-12'` y un solo dato de perfil | t14 |
| TC-014 | AC-016 | En `#pfProg` escribir «Programa inexistente» (dato ficticio) y guardar | `#pfE` dice «Elige tu programa académico de la lista.»; `#pfProg` está dentro de un `.pf-cb.bad`; `S.perfil.programa` no cambia | — |
| TC-015 | AC-017 | Escribir `zzz` en `#pfDep`; leer `#pfDep-lb`; pulsar Esc | La lista contiene un `.pf-none` con «No encontramos «zzz». Revisa la escritura o prueba con otra palabra.»; con Esc la lista queda `hidden`, `aria-expanded = "false"` y el foco sigue en `#pfDep` | — |
| TC-016 | AC-018 | Contar las opciones de `#pfFac`, las opciones de `#pfDep-lb` sin filtro y las de `#pfProg-lb` sin filtro, y los `.pf-g` de programa | 6 facultades, 29 dependencias, 98 programas y 4 encabezados de grupo | Parcial: t19 y t14 registran las 6 facultades |
| TC-017 | AC-019 | Crear un programa nuevo en Administración (pestaña de catálogo) y abrir «Mis datos» como Estudiante | El programa nuevo aparece en la lista sin tocar el código | — (hoy falla: TD-001, ADR-009; se verifica en `specs/021-catalog-single-source/`) |
| TC-018 | AC-020 | Guardar un perfil de Estudiante con programa y leer `S.perfil.facultad` | Con la relación cargada, la facultad corresponde al programa. Hoy queda vacía: los 75 documentos de `programas` tienen `facultad: ""` | — (Q-004) |
| TC-019 | AC-021 | Crear un tipo de usuario nuevo en Administración y elegirlo en `#pfT` | `#pfDin` queda vacío y el formulario se guarda sin campo de perfil | — |
| TC-020 | AC-022 | axe-core sobre «Mis datos» con el combobox abierto; recorrido con teclado por `#pfProg` | Sin violaciones serias de WCAG A/AA; `aria-activedescendant` apunta a la opción activa; `aria-selected` marca la elegida; `#pfDin` es `aria-live="polite"` | — |
| TC-021 | AC-023 | Repetir TC-001, TC-003 y TC-005 en iPhone 13 emulado | `.pf-dyn` en una sola columna; `document.scrollingElement.scrollWidth ≤ window.innerWidth`; sin errores de página | t19, t14 (captura móvil) |
| TC-022 | AC-024 | Revisar las vistas de usuario y el panel agregado con respuestas de varios perfiles ficticios | No aparecen nombre, identificación, correo, programa ni dependencia de otra persona; el panel solo muestra agregados por grupo | — |
| TC-023 | AC-025 | Escribir `perfiles/{uid}` sin el campo obligatorio desde la consola y volver a abrir el formulario de reserva | El servidor rechaza la escritura. Hoy la escritura se acepta: la validación solo existe en el cliente | — (NFR-008) |

## Regresión

El escenario central de esta spec es el **número 12** de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos): «Perfil: cambiar de tipo borra el dato anterior y se sincroniza en los tres lugares».

Entran en la suite mínima: **TC-004** (borrado del dato anterior), **TC-008** y **TC-010** (sincronización «Mis datos» → reserva → perfil, con la corrección de U-04), **TC-011** (reserva → «Mis datos»), **TC-013** (encuesta general) y **TC-002** o **TC-009** (obligatoriedad del campo con su mensaje real).
