# Spec 018 · Plan técnico

> **No hay implementación.** Este documento expone el enfoque **analizado en la fase 1** (PDR-025, `documentacion.html` §10) y lo que falta para poder planear de verdad.
>
> El plan real **requiere los planos arquitectónicos reales (Q-002), la numeración real de los espacios (Q-006) y la aprobación de PDR-025 por el CRAI** (Art. 17). Mientras eso no exista, este plan no autoriza escribir código.

## Enfoque analizado en la fase 1 (propuesto)

Un módulo nuevo que extiende la plataforma por envoltura, **sin modificar** `base.js` ni `unificado.js` (ADR-005, NFR-006), que agrega una tercera vista a la consulta unificada y un editor en administración.

| Pieza | Decisión (propuesta) | Requisitos |
|---|---|---|
| Vista «Plano» | Tercera pestaña de `#buscar`, junto a «Espacios disponibles» y «Horario del día». Lee la consulta de `S.u`; no define una consulta propia | FR-001, FR-009, FR-013 |
| Estado de las figuras | Se pinta el resultado de `estadoRango` por recurso para el rango consultado. **Cero lógica de disponibilidad nueva** (BR-004) | FR-006, FR-008 |
| Panel del espacio | Envoltorio de `ficha` para abrirla desde una figura, con «Seleccionar este espacio» → `selBar` → `abrirRec` → `formReserva` | FR-005, FR-010, FR-011 |
| Datos del plano | `pisos` (o las `ubicaciones` existentes, ver A1) y `planos/{piso}` con las figuras en coordenadas normalizadas, en versión borrador y publicada; `zonas` para lo no reservable | FR-002, FR-017, FR-018 |
| Vínculo figura → recurso | Campo `recursoId` obligatorio por figura, validado contra `recursos` activos. Dibujar no crea recursos | FR-015 |
| Plano de fondo | Imagen o SVG guardado como activo con `claude.use('assets')` (ADR-003); el archivo original no se altera | FR-016 |
| Editor de administración | Pestaña nueva en administración, visible solo para editores (`rol()`); dibujo de rectángulos y polígonos, mover, redimensionar, rotar, previsualizar y publicar | FR-014, FR-019 |
| Render | SVG con `viewBox` y coordenadas normalizadas; el zoom y el pan se aplican al `viewBox`, no al tamaño del contenedor (evita desplazamiento horizontal de la página) | FR-004, NFR-002, NFR-003 |
| Biblioteca gráfica | S03 §12 sugiere Konva.js, Fabric.js o D3.js para el editor. **No se elige aquí**: requiere ADR y depende de ADR-006 | NFR-007 |
| Alternativa no visual | La lista «Espacios disponibles» sigue siendo la ruta completa de búsqueda y reserva; el plano nunca es obligatorio | NFR-001 |

## Paso preparatorio que **sí** se puede hacer sin los planos

Solo uno, y es de diseño, no de interfaz:

- **Definir el modelo de datos y el contrato «figura → recurso»** (FR-002, FR-015, FR-017, FR-018) y registrarlo en [data-model.md](../../docs/architecture/data-model.md) con sus reglas de acceso, junto con la decisión de reutilizar `ubicaciones` en lugar de crear `pisos`. Esto no depende de la geometría del edificio y evita que, cuando lleguen los planos, se improvise un catálogo paralelo (Art. 10, Art. 11, TD-001).

Todo lo demás (dibujar figuras, calibrar coordenadas, rotular espacios, publicar un piso) depende de Q-002 y Q-006.

## Riesgos y deuda

- **Q-002 (bloqueante).** Sin los planos reales no hay nada que dibujar. Un plano genérico o aproximado está prohibido (business-context, S03 §15, Art. 16) y además induciría a error físico al usuario: no se evalúa como alternativa.
- **Q-006 (bloqueante).** Rotular el plano con la numeración provisional («Cubículo individual 5») mandaría a la persona a un espacio equivocado.
- **TD-001.** Crear colecciones `pisos` y `zonas` sin decidir su relación con `ubicaciones` y `recursos` aumentaría la duplicación de catálogos.
- **TD-003 y R-05.** Una envoltura más sobre `ficha`, `uRefresh` y `shellBuscar` crece la cadena de 20+ funciones envueltas y el riesgo por orden de carga: el módulo iría después de `unificado.js`.
- **NFR-007 / ADR-006.** Introducir una biblioteca gráfica antes de decidir el stack de producción crea trabajo que habría que repetir.
- **SEC-01, SEC-04.** El editor escribe datos administrativos con autorización decidida en el cliente: sin validación en el servidor, un usuario autenticado podría alterar los planos.
- **R-04.** El plano del piso 2 incluye 40 computadores: hay que confirmar que el repintado no degrade la interfaz en celular (NFR-008).

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md). En orden:

1. Recibir los planos arquitectónicos reales de los pisos 1, 2 y 3 (Q-002).
2. Recibir la numeración real de salas, cubículos y zonas (Q-006).
3. Aprobación de PDR-025 por el CRAI, incluida la decisión sobre la leyenda de colores (A3) y el rojo de acción (Q-003).
4. Decidir el modelo de datos (`ubicaciones` frente a `pisos`; `zonas` frente a recursos no reservables) y registrarlo con ADR si cambia la frontera de datos.
5. ADR de la biblioteca gráfica, después de ADR-006.
6. Solo entonces: plan de implementación real, con tareas, estimación y suite de regresión.
