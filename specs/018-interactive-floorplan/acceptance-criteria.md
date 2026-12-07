# Spec 018 · Criterios de aceptación

> Formato Dado / Cuando / Entonces.
>
> **Ninguno está verificado**: la funcionalidad no existe (F-22 no implementada) y la spec está BLOCKED por Q-002 y Q-006. No hay script en `references/verification-evidence/` que aplique.
>
> Los casos de prueba están en [test-cases.md](test-cases.md).

| ID | FR | Criterio | Verificación |
|---|---|---|---|
| AC-001 | FR-020 | **Dado** un piso sin su plano arquitectónico real, **cuando** se intenta publicar su vista «Plano», **entonces** la publicación se rechaza e indica que falta el plano real; en ningún caso se muestra una imagen genérica, aproximada o de banco | No verificado |
| AC-002 | FR-003, FR-005 | **Dado** un plano publicado, **entonces** cada figura muestra el nombre o el código del recurso vinculado, idéntico al del catálogo, y la numeración es la oficial del CRAI (Q-006), no la provisional | No verificado |
| AC-003 | FR-007 | **Dado** el plano de un piso, **entonces** hay una leyenda visible y cada figura comunica su estado con texto o ícono además del color | No verificado |
| AC-004 | FR-002 | **Dado** el catálogo con 3 pisos activos (`u-p1`, `u-p2`, `u-p3`), **cuando** abro el selector de piso, **entonces** se ofrecen exactamente los pisos activos del catálogo y no existe un segundo catálogo de pisos | No verificado |
| AC-005 | FR-015 | **Dado** el editor de planos, **cuando** dibujo una figura y guardo sin vincularla a un recurso existente, **entonces** no se guarda la figura y el número de registros de `recursos` no cambia | No verificado |
| AC-006 | FR-006 | **Dado** un recurso libre de 10:00 a 10:45 y ocupado de 10:45 a 11:00, **cuando** consulto de 10:00 a 11:00, **entonces** su figura no aparece disponible y su estado coincide con el que muestran «Espacios disponibles» y «Horario del día» para la misma consulta (BR-004) | No verificado |
| AC-007 | FR-006 | **Dado** un recurso con una reserva de 15:00 a 16:00, **cuando** consulto de 9:00 a 10:00 del mismo día, **entonces** su figura aparece disponible (no queda ocupada todo el día) | No verificado |
| AC-008 | FR-008 | **Dado** el plano abierto, **cuando** se confirma o se cancela una reserva de un recurso visible en ese piso y horario, **entonces** su figura cambia de estado sin recargar la página | No verificado |
| AC-009 | FR-005 | **Dado** una figura de un recurso, **cuando** la selecciono, **entonces** el panel muestra nombre, código, piso, categoría, fotografía, descripción, capacidad, equipamiento, horario, normas, duración máxima y disponibilidad, tomados del registro de `recursos` | No verificado |
| AC-010 | FR-010 | **Dado** un espacio disponible seleccionado en el plano, **cuando** pulso la acción de reservar, **entonces** paso por las recomendaciones obligatorias (BR-021) y llego al formulario con ese espacio y ese horario precargados, sin volver a elegir el espacio | No verificado |
| AC-011 | FR-011 | **Dado** un espacio seleccionado en el plano, **cuando** otra persona reserva ese espacio y horario antes de confirmar, **entonces** se rechaza la reserva con el mensaje existente de BR-006 y la figura pasa a ocupada | No verificado |
| AC-012 | FR-004, NFR-002 | **Dado** el plano en un iPhone 13 (390 px), **cuando** acerco, alejo y desplazo el plano, **entonces** el desplazamiento ocurre dentro del contenedor, la página no se desplaza horizontalmente y las áreas táctiles miden al menos 44 px | No verificado |
| AC-013 | FR-012 | **Dado** el plano de un piso, **cuando** aplico un filtro (tipo, capacidad, equipamiento, disponibilidad o nombre o código), **entonces** se destacan las figuras que cumplen y las demás pierden protagonismo, sin cambiar la consulta | No verificado |
| AC-014 | FR-013 | **Dado** el plano de un piso, **entonces** el resumen inferior cumple `disponibles + ocupados + fuera de servicio = total` y coincide con los indicadores de la consulta unificada para la misma fecha y horario | No verificado |
| AC-015 | FR-018 | **Dado** una zona de libre acceso, de circulación o de servicios en el plano, **cuando** la pulso, **entonces** se muestra información de orientación y **no** hay acción de reserva | No verificado |
| AC-016 | FR-019, NFR-009 | **Dado** un usuario sin rol de edición, **cuando** intenta abrir el editor o escribir un plano directamente, **entonces** la acción se rechaza por la regla de acceso y no solo por la interfaz | No verificado |
| AC-017 | NFR-001 | **Dado** un usuario que no puede usar el plano (lector de pantalla, sin visión del detalle gráfico o con conexión limitada), **cuando** entra a los resultados, **entonces** completa la búsqueda y la reserva por «Espacios disponibles» sin pasar por el plano | No verificado |
| AC-018 | NFR-001 | **Dado** el plano, **cuando** recorro las figuras con el teclado, **entonces** cada figura recibe foco visible, se activa con Enter o barra espaciadora y expone su nombre, su piso y su estado a las tecnologías de asistencia | No verificado |
| AC-019 | NFR-003 | **Dado** el sistema con «reducir movimiento» activo, **entonces** el zoom, el pan y los cambios de estado no usan animaciones | No verificado |
| AC-020 | NFR-004 | **Dado** una figura ocupada, **entonces** no muestra nombre, identificación ni correo de quien reservó (BR-008) | No verificado |
| AC-021 | NFR-005, FR-016 | **Dado** un plano publicado, **entonces** el fondo es el archivo cargado por el CRAI y el archivo original no fue alterado | No verificado |
| AC-022 | FR-017 | **Dado** un plano con figuras guardadas en coordenadas normalizadas, **cuando** lo veo en 1366 × 900 y en 390 px, **entonces** cada figura conserva su posición y proporción relativas al plano de fondo | No verificado |
| AC-023 | FR-014, FR-017 | **Dado** un plano publicado y un borrador en edición, **cuando** modifico el borrador, **entonces** los usuarios siguen viendo la versión publicada hasta que se publica el borrador | No verificado |
| AC-024 | FR-001, FR-009 | **Dado** una consulta con fecha, horario, personas y filtros, **cuando** cambio de piso en el plano o cambio entre «Plano», «Espacios disponibles» y «Horario del día», **entonces** la consulta y la selección válida se conservan | No verificado |
| AC-025 | FR-021 | **Dado** el plano publicado, **entonces** los indicadores de ocupación por piso se calculan con las reservas existentes y no se crea una colección de analítica nueva | No verificado |
