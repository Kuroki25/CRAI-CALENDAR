# Spec 017 · Criterios de aceptación

> Formato Dado / Cuando / Entonces. Estado de verificación:
> - **VERIFIED (prototipo)**: con evidencia reproducible en `references/verification-evidence/`. Solo aplica a los criterios de los elementos **absorbidos** por el flujo unificado.
> - **No verificado**: el comportamiento no está implementado, o está implementado sin evidencia específica.
>
> Nada de esta spec es verificable mientras la propuesta no se apruebe e implemente. Los casos de prueba están en [test-cases.md](test-cases.md).

| ID | FR | Criterio | Verificación |
|---|---|---|---|
| AC-001 | FR-001, FR-018 | **Dado** el prototipo, **cuando** abro `#inicio`, **entonces** veo el hero con la ilustración original del banner y el título del inicio, y **no** existe una segunda página de bienvenida ni otra ruta de entrada | VERIFIED (prototipo): t25, t28 (`#app h1` y logo con `naturalWidth > 0`) |
| AC-002 | FR-002 | **Dado** `#inicio`, **cuando** elijo un tipo en el buscador y pulso «Buscar espacios disponibles», **entonces** paso a los resultados de esa consulta sin otro formulario intermedio | VERIFIED (prototipo): t25, t28 (`#ufTipo` + `.u-go`) |
| AC-003 | FR-003 | **Dado** `#inicio` con el catálogo real, **entonces** «Espacios por piso» muestra los 9 tipos activos agrupados en 3 pisos, con su conteo, capacidad, duración máxima y la marca de aprobación previa | No verificado (visible en la captura de t25; sin aserción) |
| AC-004 | FR-004 | **Dado** la barra superior, **cuando** pulso «Reservar espacio», **entonces** se abre el menú con los tipos agrupados por piso y al elegir uno llego a los resultados con ese tipo cargado | VERIFIED (prototipo): t3 abre el menú; el agrupamiento por piso no tiene aserción |
| AC-005 | FR-005 | **Dado** un espacio seleccionado, **cuando** intento continuar sin aceptar los compromisos de uso, **entonces** la reserva no se confirma y se abre la ventana de recomendaciones | VERIFIED (prototipo): t8, t25, t28 |
| AC-006 | FR-006, FR-013 | **Dado** el pie del inicio, **entonces** muestra el concepto de marca y el horario de servicio; **y** cuando se implemente FR-013, muestra además el logotipo oficial a color, «Universidad Autónoma de Occidente» y el aviso de tratamiento de datos (Ley 1581 de 2012) | Parcial: el pie actual existe (`.u-foot`); el contenido institucional, No verificado |
| AC-007 | FR-007 | **Dado** una categoría nueva activada en Administración y otra inactiva, **cuando** abro `#inicio`, **entonces** «¿Qué necesitas hoy?» incluye la activa y **no** incluye la inactiva, sin cambiar código | No verificado |
| AC-008 | FR-007, FR-018 | **Dado** una tarjeta de «¿Qué necesitas hoy?», **cuando** pulso su acción, **entonces** llego a los resultados existentes con ese tipo cargado, conservando la fecha, el horario y las personas que ya tenía | No verificado |
| AC-009 | FR-008 | **Dado** las tarjetas, **entonces** cada título coincide con el nombre del catálogo y no aparecen «Equipos tecnológicos» ni «Otros espacios» como títulos (PDR-008) | No verificado |
| AC-010 | FR-009, FR-011 | **Dado** «El CRAI en cifras», **entonces** cada cifra coincide con el conteo real del catálogo y de la ocupación (3 pisos, 9 tipos activos, N espacios disponibles) y lleva la nota de a qué corresponde; **y** ninguna cifra está escrita en el código | No verificado |
| AC-011 | FR-010 | **Dado** que no existe definición de «Recursos tecnológicos» ni de «Espacios de aprendizaje», **entonces** esas dos cifras **no aparecen** en la sección, ni con cero ni con un marcador | No verificado |
| AC-012 | FR-012 | **Dado** la misma consulta (fecha, horario, personas), **cuando** comparo los indicadores del inicio con los de los resultados, **entonces** dan exactamente los mismos conteos y la suma es igual al total del conjunto evaluado | No verificado |
| AC-013 | FR-014 | **Dado** el panel «Compromisos de uso» de la barra superior, **entonces** muestra el mismo texto y la misma versión que la ventana obligatoria de la reserva; **y** consultarlo ahí **no** sustituye la aceptación previa a confirmar (BR-021) | No verificado |
| AC-014 | FR-015 | **Dado** una fecha y un horario ya elegidos, **cuando** pulso una necesidad en «Cuéntanos qué vas a hacer», **entonces** la consulta pasa al tipo correspondiente sin modificar en silencio la fecha, el horario ni las personas | No verificado |
| AC-015 | FR-016, NFR-006 | **Dado** un usuario con una reserva próxima, **entonces** el inicio muestra espacio, piso, fecha, hora y estado **solo** de sus reservas, y ninguna sección muestra datos de otras personas (BR-008) | No verificado |
| AC-016 | NFR-001, NFR-002 | **Dado** la bienvenida en un iPhone 13 emulado, **entonces** la página no se desplaza horizontalmente, las áreas táctiles miden al menos 44 px, el foco es visible con teclado y axe-core no reporta violaciones serias de WCAG A/AA | No verificado. El inicio actual cumple el celular: t25, t28 (`scrollWidth ≤ innerWidth`) |
| AC-017 | NFR-003 | **Dado** la bienvenida implementada, **entonces** usa el logotipo original sin redibujar ni recolorear, las ilustraciones originales y solo colores de `:root`; **y** el rojo de acción no se usa en etiquetas de sección ni para el estado «reservado» | No verificado. El logotipo original carga hoy en el inicio: t25, t28 (`#logoSlot img`) |
