# Spec 017 · Casos de prueba

> Casos para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://`, con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real y datos ficticios de la demo, rotulados como tales. Nunca datos personales reales.
>
> **Selectores: por definir en la implementación.** La propuesta de bienvenida no está construida, así que los casos TC-007 a TC-017 describen el comportamiento a verificar sin nombrar selectores: no se inventan nombres de clases, ids ni funciones para código que no existe.
>
> Selectores reales que sí existen hoy, y que solo se usan en los casos de los elementos **absorbidos** (TC-001 a TC-006): `#inicio`, `#buscar`, `.u-hero`, `#uSearch`, `#ufTipo`, `.u-go`, `.u-pisos`, `.u-pi`, `#qresB`, `#qresM`, `#uRec`, `#uRecA`, `#uRecGo`, `.u-foot`, `#logoSlot img`, `#app h1`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Abrir `#inicio`; leer `#app h1` y `#logoSlot img`; buscar otra ruta de bienvenida | Hero visible con la ilustración del banner; el logotipo carga; no existe más ruta de entrada que `#inicio` | t25, t28 |
| TC-002 | AC-002 | En `#inicio`, elegir un tipo en `#ufTipo` y pulsar `.u-go` | La ruta pasa a `#buscar` con los resultados de la consulta | t25, t28 |
| TC-003 | AC-003 | Abrir `#inicio` con el catálogo real y recorrer `.u-pisos .u-pi` | 9 tipos activos agrupados en 3 pisos, con conteo, capacidad, duración y marca de aprobación donde aplica | t25 (captura) |
| TC-004 | AC-004 | Pulsar `#qresB` y revisar `#qresM`; elegir un tipo | El menú se abre agrupado por piso; al elegir, `#buscar` con ese tipo cargado | t3 (parcial) |
| TC-005 | AC-005 | Seleccionar un espacio y continuar; intentar confirmar sin marcar `#uRecA` | No se crea la reserva; `#uRec` abierto; al aceptar, el formulario se abre | t8, t25, t28 |
| TC-006 | AC-006 | Leer `.u-foot` en `#inicio` | Hoy: concepto de marca y horario de servicio. Tras FR-013: además logotipo, institución y aviso de Ley 1581 | — |
| TC-007 | AC-007 | Activar una categoría nueva en Administración y desactivar otra; recargar `#inicio` | «¿Qué necesitas hoy?» incluye la activa y omite la inactiva, sin cambios de código | — |
| TC-008 | AC-008 | Fijar fecha, horario y personas en el buscador; pulsar la acción de una tarjeta de «¿Qué necesitas hoy?» | Resultados con ese tipo cargado y con la fecha, el horario y las personas conservados | — |
| TC-009 | AC-009 | Comparar los títulos de las tarjetas con los nombres de `categorias` | Coinciden uno a uno; no aparecen «Equipos tecnológicos» ni «Otros espacios» como títulos | — |
| TC-010 | AC-010 | Leer «El CRAI en cifras» y compararlo con el catálogo y la ocupación del momento | Pisos = 3, tipos de espacios = 9, espacios disponibles = el conteo real; cada cifra con su nota de contexto; ningún número fijo en el código | — |
| TC-011 | AC-011 | Revisar la sección de cifras | No aparecen «Recursos tecnológicos» ni «Espacios de aprendizaje» mientras no exista su definición | — |
| TC-012 | AC-012 | Con la misma consulta, comparar los indicadores del inicio con los de los resultados | Conteos idénticos; disponibles + ocupados + no operativos = total del conjunto | — |
| TC-013 | AC-013 | Abrir el panel «Compromisos de uso» de la barra superior; después iniciar una reserva | Mismo texto y misma versión que la ventana obligatoria; la reserva sigue exigiendo la aceptación (BR-021) | — |
| TC-014 | AC-014 | Fijar fecha y horario; pulsar una necesidad en «Cuéntanos qué vas a hacer» | La consulta cambia solo de tipo; fecha, horario y personas intactos; si el tipo no es compatible, se informa y se ofrece el ajuste | — |
| TC-015 | AC-015 | Con una reserva próxima propia y reservas de otros usuarios en los datos | El inicio muestra solo la propia, con espacio, piso, fecha, hora y estado; no aparecen nombres ni datos de otros | — |
| TC-016 | AC-016 | Abrir la bienvenida en iPhone 13 emulado; recorrer con teclado; ejecutar axe-core | `scrollWidth ≤ innerWidth`; áreas táctiles ≥ 44 px; foco visible; sin violaciones serias de WCAG A/AA | t25, t28 (solo el inicio actual) |
| TC-017 | AC-017 | Revisar los colores y las imágenes computados de las secciones nuevas | Solo valores de `:root`; logotipo e ilustraciones originales; el rojo de acción no se usa en etiquetas de sección ni para «reservado» | — |

## Regresión

De la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos), esta spec toca dos escenarios y debe mantenerlos en verde:

- escenario 14 (una categoría nueva creada en Administración aparece sin cambiar código) → **TC-007**;
- escenario 15 (celular de 390 px sin desplazamiento horizontal) → **TC-016**.

Además, al implementarse no debe romper TC-001 a TC-005, que corresponden a comportamiento ya verificado del flujo unificado (`001/TC-001`, `001/TC-016`, `001/TC-017` y `001/TC-018`).
