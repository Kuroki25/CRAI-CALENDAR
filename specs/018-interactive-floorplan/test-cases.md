# Spec 018 · Casos de prueba

> **Describen el comportamiento a verificar cuando la funcionalidad exista.** Hoy no hay nada que ejecutar: F-22 no está implementada y la spec está BLOCKED (Q-002, Q-006).
>
> **Selectores: por definir en la implementación.** No se nombran clases, identificadores ni funciones de código que no existe. Los selectores reales que ya existen y se reutilizarían (`#ufFecha`, `#ufIni`, `#ufFin`, `#uSbGo`, `#uRec`, `#uRecA`, `#rform`, `#ugrid`) están listados en [../001-unified-availability/test-cases.md](../001-unified-availability/test-cases.md).
>
> **Entorno previsto:** paquete local por `file://` con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13 emulado. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real (3 pisos, 63 recursos activos) y datos **ficticios** rotulados para reservas y perfiles. Nunca datos personales reales. El plano de fondo debe ser el archivo real entregado por el CRAI (Q-002); no se fabrica uno para probar.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Con un piso sin plano cargado, intentar publicar su vista «Plano» | La publicación se rechaza con el motivo; la vista no queda visible para usuarios; no se usa ninguna imagen de reemplazo | — |
| TC-002 | AC-002 | Publicar un piso y comparar cada rótulo con `recursos` | Cada figura coincide en nombre y código con el catálogo; ningún rótulo provisional | — |
| TC-003 | AC-003 | Abrir el plano de un piso con recursos en distintos estados | Leyenda visible; cada figura con texto o ícono de estado, legible también en escala de grises | — |
| TC-004 | AC-004 | Abrir el selector de piso con el catálogo real | Tres opciones (CRAI piso 1, 2 y 3); desactivar una `ubicacion` la retira del selector | — |
| TC-005 | AC-005 | En el editor, dibujar una figura y guardar sin vincular recurso | Error de validación; la figura no se guarda; el total de `recursos` antes y después es igual (63 activos) | — |
| TC-006 | AC-006 | Ocupar la franja 10:45 de un cubículo (datos ficticios) y consultar 10:00–11:00 en las tres vistas | Las tres muestran el mismo estado: no disponible | — |
| TC-007 | AC-007 | Reservar 15:00–16:00 y consultar 9:00–10:00 del mismo día | La figura aparece disponible | — |
| TC-008 | AC-008 | Con el plano abierto, cancelar una reserva de ese piso y horario desde otra pestaña de la misma sesión | La figura pasa a disponible sin recargar | — |
| TC-009 | AC-009 | Seleccionar la figura de una Sala de estudio en grupo | El panel muestra los campos del registro, incluidos capacidad, equipamiento, reglas y fotografía | — |
| TC-010 | AC-010 | Desde una figura disponible, pulsar la acción de reservar y completar el flujo | Se abren las recomendaciones; al aceptar, el formulario llega con espacio, fecha, horario y personas precargados; el espacio no se vuelve a pedir | — |
| TC-011 | AC-011 | Dos sesiones sobre la misma base: A selecciona en el plano, B reserva ese espacio y horario; A confirma | A recibe el mensaje de BR-006 y la figura queda ocupada | — (requiere la versión publicada: `localStorage` está aislado) |
| TC-012 | AC-012 | En iPhone 13, acercar, alejar y desplazar el plano | `scrollWidth ≤ innerWidth` de la página; el plano se mueve dentro de su caja; áreas táctiles ≥ 44 px | — |
| TC-013 | AC-013 | Filtrar por capacidad ≥ 6 y por nombre o código | Solo las figuras que cumplen quedan destacadas; la consulta (fecha, horario, personas) no cambia | — |
| TC-014 | AC-014 | Leer el resumen inferior y los indicadores de la consulta para el mismo piso y horario | Las cifras coinciden y la suma es igual al total de recursos del piso | — |
| TC-015 | AC-015 | Pulsar una zona de circulación o de libre acceso | Información de orientación sin acción de reserva | — |
| TC-016 | AC-016 | Con una cuenta sin rol de edición, abrir la ruta del editor e intentar escribir un plano | Ambas acciones se rechazan; la escritura falla por la regla de acceso | — |
| TC-017 | AC-017 | Completar una reserva usando solo «Espacios disponibles», sin abrir el plano | La reserva se crea; el plano nunca es obligatorio | — |
| TC-018 | AC-018, AC-003 | Recorrer el plano con teclado y pasar axe-core sobre la vista | Foco visible, activación con Enter o barra espaciadora, nombre y estado expuestos; sin violaciones serias de WCAG 2.1 A/AA | — |
| TC-019 | AC-019 | Activar «reducir movimiento» y usar zoom y pan | Sin animaciones ni desplazamientos suavizados | — |
| TC-020 | AC-020 | Ver un piso con reservas de terceros (datos ficticios) | Ninguna figura ni panel muestra nombre, identificación o correo | — |
| TC-021 | AC-021 | Comparar el archivo de fondo publicado con el original entregado | Mismo archivo, sin recorte ni recoloreado; el original permanece intacto | — |
| TC-022 | AC-022 | Ver el mismo plano en 1366 × 900 y en 390 px | Las figuras conservan su posición y proporción relativas al fondo | — |
| TC-023 | AC-023 | Editar el borrador de un piso publicado y consultarlo como usuario; luego publicar | Antes de publicar, el usuario ve la versión anterior; después, la nueva | — |
| TC-024 | AC-024 | Con una consulta y una selección válidas, cambiar de piso y entre las tres vistas | Fecha, horario, personas, filtros y selección se conservan | — |
| TC-025 | AC-025 | Revisar el origen de los indicadores de ocupación por piso | Se calculan con las reservas existentes; no hay colección de analítica nueva | — |

## Regresión

Ninguno de estos casos entra hoy en la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos), porque la funcionalidad no existe.

Cuando se implemente, los candidatos son **TC-006, TC-010, TC-011, TC-017 y TC-018**: cubren que el plano no duplique la disponibilidad (BR-004), que la reserva pase por las recomendaciones (BR-021) y el conflicto de concurrencia (BR-006), y que el plano nunca sea la única vía de reserva (NFR-001). Su automatización depende además de TD-011 (no hay suite versionada).
