# Spec 021 · Plan técnico

> **No hay implementación.** Este plan es una **propuesta** (`PROPOSED`) y está **BLOCKED** por Q-020: no se ejecuta ningún paso de carga antes de que el CRAI y Registro académico definan la lista institucional de programas. Se puede hacer dentro del prototipo actual, sin decidir el stack (ADR-006).

## Enfoque propuesto

Tres colecciones administrables como única fuente, cargadas una vez desde las listas aprobadas, y un solo camino de lectura para todas las pantallas. Se extiende por envoltura, sin modificar `base.js` ni `modulos.js` (ADR-005), igual que se hizo con PDR-019.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Colección de programas | **Reutilizar `programas`**, que ya existe, ya se suscribe en `modulos.js` y ya tiene CRUD. No se crea otra (art. 11) | FR-002, FR-003 |
| Colecciones de facultades y dependencias | Dos colecciones nuevas con el patrón de catálogo (`nombre`, `orden`, `activo`, `eliminado`). Identificadores a aprobar con el equipo antes de escribir código; se registran en `data-model.md` junto con sus reglas de acceso **en el mismo cambio** | FR-001, FR-005, FR-006, NFR-004 |
| Carga inicial | Script de semilla desde `datos/catalogos-encuesta.json` (FR-016) con los ID derivados del nombre (`p-<slug>`), ejecutado una sola vez, idempotente y registrado en la auditoría. No borra ni sobrescribe registros existentes | FR-016, FR-017, NFR-002, A3 |
| Reconciliación 98 ↔ 75 | Informe previo, no automático: comparación normalizada con `xn`, tres listas (solo en 98 / solo en 75 / en ambas con grafía distinta) y decisión humana por fila. Las 75 están en MAYÚSCULAS y algunas sin tildes | FR-017, Q-020 |
| Lectura única | Sustituir `CAT.programas`, `CAT.facultades`, `CAT.dependencias` y `FACS` por lecturas del catálogo (`C()` y `act()`), conservando `combo`, `comboHTML` y el orden por grupos | FR-001, FR-014, NFR-007 |
| Facultad | Un único resolutor que lee el campo `facultad` del programa. `facCanon` y `facMatch` quedan **solo** para interpretar valores históricos en los filtros | FR-007, FR-008 |
| Histórico | No se toca ningún registro guardado. Se conservan `selProgramas`, `selFacultades`, `datoAnterior` y el aviso «Dato anterior…» | FR-011, FR-012, FR-013 |
| Equivalencia | Línea base con los scripts existentes (t19, t20, t22, t24, t26, t27) **antes** de migrar; se repiten después y se exige diferencia 0 en indicadores y en las opciones de los filtros | FR-015, NFR-002 |
| Administración | Formulario de programa con el `nivel` de la lista vigente y la facultad tomada del catálogo; `XUF` deja de ofrecer solo las 4 de `FACS` | FR-004, FR-005, FR-009 |
| Texto libre | Se retira la opción «Dependencia administrativa u otro programa» de `enhProg` y el `#xiP` de las demás encuestas pasa al campo dinámico del perfil | FR-014, BR-012 |

## Orden sugerido

1. Línea base de comportamiento (paso 1 de la estrategia de migración) y conteos de referencia.
2. Informe de reconciliación → decisión del CRAI (Q-020) y, si llega, la relación programa → facultad (Q-004).
3. Modelo de datos y reglas de acceso documentados y aprobados.
4. Carga inicial en una copia local; comparación de indicadores.
5. Cambio de lectura en las pantallas, pantalla por pantalla, con regresión entre pasos (art. 13).
6. Retiro de `CAT` y `FACS` del código y cierre de TD-001 y ADR-009.

## Riesgos

- **Pérdida o reescritura de histórico.** Es el riesgo que puede hacer fracasar la migración: si un valor desaparece del catálogo y además se reescribe el registro, se pierde información de encuestas y reservas que no se puede reconstruir (FR-011, NFR-002). Mitigación: la carga solo agrega; ninguna rutina normaliza registros existentes.
- **Indicadores que dejan de cuadrar** si un valor histórico desaparece de los filtros (PDR-019, spec 012). Mitigación: FR-012 y la comparación de diferencia 0.
- **R-05 · orden de carga:** los formularios de perfil se pintan antes de que lleguen las colecciones. Hoy `enhProg` ya reintenta hasta 20 veces cada 400 ms; el combobox del perfil no tiene esa espera (NFR-008).
- **TD-003 · cadena de envoltorios:** son más de 20 funciones globales envueltas; cambiar la fuente de las listas toca `perfil-encuesta.js` y `modulos.js` a la vez.
- **TD-001** se cierra en la parte de programas, facultades y dependencias; la parte de servicios (`SERV_UPS`) sigue abierta.
- **TD-011 · sin suite versionada:** sin el paso 1 de la estrategia, la equivalencia no se puede demostrar.
- **R-01 / SEC-04:** las reglas de acceso del prototipo permiten escribir a cualquier editor; un catálogo institucional editable sin control en el servidor es un riesgo nuevo que hay que anotar en `security.md` (NFR-005).

## Pendiente para cerrar la spec

1. **Q-020:** lista institucional de programas (bloquea todo lo demás).
2. **Q-004:** relación programa → facultad, idealmente con la misma entrega.
3. Decisión sobre los identificadores de las dos colecciones nuevas y sus reglas de acceso (NFR-004).
4. Decisión sobre las tres preguntas sin `Q` asignada de [spec.md](spec.md) (grupo histórico de facultad, adivinanza por palabras clave, niveles del programa).
5. Suite de regresión versionada (paso 1 de la estrategia, TD-011).
6. Aprobación de ADR-009 como decisión, no como propuesta (art. 17).
