# Spec 021 · Casos de prueba

> Casos para los criterios de [acceptance-criteria.md](acceptance-criteria.md). La spec **no está implementada**: estos casos describen el comportamiento **a verificar** cuando se ejecute la migración. Ninguno tiene evidencia del comportamiento migrado.
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://` con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13; para el prototipo modular, `prototipo-unificado/` servido en el puerto 8765. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real y datos **ficticios** de la demo, rotulados como tales (por ejemplo el programa de prueba «Programa de prueba CRAI»). Nunca datos personales reales.
>
> **Selectores: por definir en la implementación** para todo lo nuevo (colecciones de facultades y dependencias, formularios de administración de esos catálogos y script de carga inicial). No se inventan nombres.
>
> **Selectores reales existentes**, verificados por grep sobre `js/perfil-encuesta.js`, `js/modulos.js` y los scripts t19…t27, que se usan en los casos de **no regresión**:
> - perfil y «Mis datos»: `#pfT`, `#pfDin`, `#pfE`, `#pf [type=submit]`, `#pfProg`, `#pfProg-lb`, `#pfFac`, `#pfDep`, `#pfDep-lb`, `#pfSem`, `#pfVis`, `.pf-ant`;
> - formulario de reserva: `#pTipo`, `#pProg`, `#prDin`, `#prProg`, `#prFac`, `#prDep`;
> - intro de las demás encuestas: `#xiT`, `#xiP`, `#xiF`, `#xiSe`;
> - filtros de Informes e Indicadores: `#xdPr`, `#xdF`, `#xdC`, `#xdS`, `#xdDep`, `#xdP`;
> - panel «Resultados de la encuesta general»: `#pfP`, `#pfF`, `#pfDp`;
> - administración: `#snav button[data-t="xusuarios"]`, `[data-new="programas"]`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Buscar en `js/` las cadenas `CAT.programas`, `CAT.facultades`, `CAT.dependencias`, `FACS` y el literal de 98 nombres | Sin resultados en el código de ejecución; el único lugar con las listas es `datos/catalogos-encuesta.json` como semilla | — |
| TC-002 | AC-002 | En `#mis-reservas`, elegir «Estudiante» en `#pfT`; abrir `#pfProg` y leer las opciones de `#pfProg-lb` y el texto de ayuda | Las opciones y sus encabezados de grupo coinciden una a una con los registros activos de la colección; el texto de ayuda indica la misma cantidad | — (línea base del comportamiento actual: t19) |
| TC-003 | AC-003, AC-014 | En `#admin` › `xusuarios`, pulsar `[data-new="programas"]`, crear «Programa de prueba CRAI» con su nivel y guardar; volver a `#mis-reservas` sin recargar | El programa aparece en `#pfProg` y en `#xdPr` sin tocar el código; hay una entrada nueva en Auditoría | — |
| TC-004 | AC-004 | Abrir el formulario de usuario del panel y el de programa; leer las opciones del campo de facultad | 6 opciones, con «Bienestar Universitario» e «Instituto de Idiomas», iguales a las de `#pfFac` | — (hoy ofrecen 4: `FACS`) |
| TC-005 | AC-005 | Abrir una encuesta distinta de `enc-general`; en «Antes de comenzar», revisar el campo de programa | Mismo campo dinámico y misma lista que el resto de la plataforma; no existe la opción «Dependencia administrativa u otro programa» ni un `input` de texto libre visible | — (hoy `enhProg` muestra 75 y la opción de texto libre) |
| TC-006 | AC-006 | Guardar un perfil ficticio de Profesor con «Instituto de Idiomas»; verlo en el panel de usuarios y filtrar por esa facultad en Informes | El valor se muestra igual en las tres pantallas y el filtro lo encuentra | — (línea base: t19 guarda «Instituto de Idiomas»; t27 lo usa en `#prFac`) |
| TC-007 | AC-007 | Con un programa de catálogo **sin** facultad, guardar el perfil de un estudiante ficticio y leer el perfil guardado; repetir con un programa **con** facultad | Primer caso: sin facultad guardada. Segundo caso: la facultad exacta del catálogo, no una deducida del nombre | — (línea base: t19 imprime `facultad` del perfil) |
| TC-008 | AC-008 | Con una respuesta ficticia cuyo programa no está en el catálogo, abrir el filtro `#xdPr` y seleccionarlo; repetir con `#xdF` y una facultad no vigente | El valor aparece en «Otros registros (histórico)» y al filtrar la respuesta sigue contando; los totales cuadran con el total general | — (línea base de conteos de opciones y grupos: t22) |
| TC-009 | AC-009 | Guardar en el perfil ficticio un valor que no esté en la lista (por ejemplo `programa: 'Oficina de compras'` con tipo Administrativo) y abrir «Mis datos» | `#pfDin` muestra «Dato anterior: «Oficina de compras». Elige la opción equivalente de la lista.» con la clase `.pf-ant`; el registro guardado no cambia hasta que la persona elige | — (línea base: t20 imprime ese aviso) |
| TC-010 | AC-010 | Registrar antes de migrar los conteos de `xRange` y las opciones de `#xdPr`, `#xdF`, `#xdC`, `#xdS` y `#xdDep`; migrar; repetir con los mismos filtros | Mismos valores de `M.RC`, `M.K` y `M.V` y mismas cifras en el PDF; diferencia 0 | — (línea base: t22 y t24) |
| TC-011 | AC-011 | Contar reservas, respuestas, casos, directorio y perfiles; ejecutar la carga inicial dos veces; volver a contar | Los conteos no cambian; los catálogos no quedan duplicados; la auditoría registra una sola carga efectiva | — |
| TC-012 | AC-012 | Ejecutar el informe de reconciliación sobre las 98 y las 75, normalizando con `xn` | Tres listas sin solapamiento, con la cuenta de cada una; las coincidencias con grafía distinta quedan señaladas (por ejemplo `Administración Ambiental` ↔ `ADMINISTRACION AMBIENTAL`) | — |
| TC-013 | AC-013 | Revisar `business-rules.md` («Catálogos de perfil»), ADR-009, TD-001, Q-004, Q-020 y `project-status.md` tras el cierre | Cada documento indica la colección como única fuente; ADR-009 aprobado; TD-001 cerrado en su parte de perfil | — |
| TC-014 | AC-014, AC-009 | Recorrido completo en escritorio y en iPhone 13: «Mis datos» → encuesta general → formulario de reserva con el mismo perfil | Sin errores de página, sin desplazamiento horizontal, el dato elegido se conserva en los tres lugares (BR-059) y el combobox mantiene sus atributos ARIA | — (línea base: t19, t26, t27) |

## Regresión

De la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos), esta migración toca directamente tres escenarios y debe dejarlos en verde:

- **12** (perfil: cambiar de tipo borra el dato anterior y se sincroniza en los tres lugares) → TC-009, TC-014.
- **13** (filtros de informes por programa, facultad y servicio, y PDF con nombres completos) → TC-008, TC-010.
- **14** (una categoría creada en administración aparece sin cambiar código) → TC-003, que es el escenario 13 de S01 §23 aplicado a los catálogos de perfil.

TC-002, TC-005, TC-008, TC-009, TC-010 y TC-014 son los casos de **no regresión** que deben entrar en la suite versionada antes de ejecutar la migración (paso 1 de la estrategia de migración, TD-011).
