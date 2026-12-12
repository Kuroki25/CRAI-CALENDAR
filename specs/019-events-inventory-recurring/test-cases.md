# Spec 019 · Casos de prueba

> Casos para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Esta spec no está implementada: ningún caso es ejecutable hoy.** Describen el comportamiento a verificar cuando exista la implementación. Ninguno tiene evidencia en `references/verification-evidence/`.
>
> **Selectores: por definir en la implementación.** No se nombran clases CSS, `id` ni funciones de eventos, inscripciones, cupos, listas de espera, inventario o recurrencia porque **no existen**. Las únicas piezas reales que estos casos pueden tocar hoy son `esEquipo`, `checkIn` y `checkOut` en `references/original-prototype/prototipo-unificado/js/base.js`, y los registros `grupos/g-equipos`, `categorias/c-portatil`, `c-tv`, `c-consola`, `c-audifonos` y `recursos/r-por-01` de `datos/catalogo.json`.
>
> **Entorno previsto** (el mismo del resto de las specs): paquete local por `file://` con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13 emulado. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos: ficticios y rotulados como tales.** Ninguna persona real. Nombres de ejemplo del tipo «Asistente de prueba 1»; equipos de ejemplo del tipo «Portátil de prueba 1». Nunca datos de la versión publicada.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Entrar como personal al módulo de eventos y actividades | Las diez operaciones de FR-001 están accesibles desde el módulo | — (no implementado) |
| TC-002 | AC-002 | Crear la actividad ficticia «Taller de prueba»; agregarle dos sesiones en fechas distintas, en la Sala de capacitaciones (`c-sala-cap`), con capacidades distintas | Las dos sesiones existen con cupo, inscripciones y listado independientes; la actividad las lista | — (no implementado) |
| TC-003 | AC-003 | Inscribir a «Asistente de prueba 1» (tipo Estudiante) en la sesión 1, desde una sesión distinta a la del responsable | El inscrito queda con su propio perfil (tipo y campo de perfil según BR-059); la asistencia se puede marcar por inscrito | — (no implementado) |
| TC-004 | AC-004 | Fijar el cupo de la sesión en 1; inscribir a «Asistente de prueba 1»; intentar inscribir a «Asistente de prueba 2» | El segundo queda en lista de espera con su posición visible. **El criterio de prelación no se puede afirmar: PENDIENTE** | — (regla sin definir) |
| TC-005 | AC-005 | Con `cfg.correo.estado = no_configurado`, confirmar una inscripción y revisar la cola de correos | Hay una entrada en `cola/{uid}` con su estado; ningún texto afirma que el correo se envió | — (no implementado) |
| TC-006 | AC-006 | Crear una sesión que requiera la sala y un equipo ficticio; confirmarla; desde otra sesión de navegador intentar reservar la sala y luego el equipo en ese mismo rango | Las dos reservas se rechazan con el mensaje de conflicto; la ocupación de ambos recursos muestra el rango tomado | — (no implementado) |
| TC-007 | AC-007 | Abrir la ficha de un equipo ficticio del inventario | Se ven los once campos de FR-008, incluido el historial de utilización | — (no implementado) |
| TC-008 | AC-008 | Poner el equipo en «en mantenimiento» y buscarlo como usuario; repetir con «fuera de servicio» | No es reservable en ninguno de los dos estados; el estado se lee en texto | — (no implementado) |
| TC-009 | AC-009 | Con una reserva ficticia de un equipo en estado `confirmada`, registrar la entrega y luego la devolución desde el panel de atención | Hoy `checkIn` pide «Estado del equipo al entregarlo» y `checkOut` «Estado del equipo al recibirlo», y guardan `checkin.obs`/`checkout.obs` con `por` y `t`. **Falta** el estado estructurado y el responsable del daño | — (parcial, sin evidencia conservada) |
| TC-010 | AC-010 | Asociar dos equipos ficticios a una misma reserva | La reserva queda ligada a los dos; la ocupación de ambos refleja el rango; el usuario hizo **un** proceso de reserva | — (no implementado) |
| TC-011 | AC-011 | En Administración, activar `g-equipos` y `c-portatil`, crear el equipo ficticio «Portátil de prueba 1» y eliminar lógicamente `r-por-01`; recargar como usuario | El equipo nuevo aparece como reservable; no se modificó ningún archivo de código; `POR-01` ya no aparece | — (no implementado) |
| TC-012 | AC-012 | Crear una reserva recurrente ficticia de 4 ocurrencias semanales sobre un recurso libre | Se crean 4 ocurrencias ligadas por el identificador de serie y las 4 fechas quedaron verificadas antes de escribir. **Bloqueado**: no se puede afirmar el resultado frente a BR-017 ni BR-014 hasta que el CRAI los interprete | — (regla sin definir) |
| TC-013 | AC-013 | Ocupar previamente la fecha 3 de la serie; intentar crear la serie de 4 ocurrencias | El aviso nombra la fecha 3, ofrece una alternativa y no se crea ninguna ocurrencia sin confirmación explícita | — (no implementado) |
| TC-014 | AC-014 | Sobre una serie con una ocurrencia finalizada, una en curso y dos futuras, pulsar cancelar | Se pide elegir entre cancelar esa reserva y cancelar la serie; solo se cancelan las que cumplen BR-032; las anteriores conservan su estado | — (no implementado) |
| TC-015 | AC-015 | Consultar una sesión con inscritos desde un usuario sin rol de personal; intentar exportar el listado | Se ve el cupo disponible y ningún dato personal de otros inscritos; la exportación no está disponible y, desde el personal, queda en auditoría | — (no implementado) |
| TC-016 | AC-016 | Dos contextos de navegador sobre la misma base; inscribir simultáneamente en el último cupo | Una inscripción queda confirmada y la otra en lista de espera | — (no reproducible con `localStorage` aislado; requiere el backend de ADR-006) |
| TC-017 | AC-017 | axe-core sobre las pantallas nuevas en 1366 × 900 y en iPhone 13; recorrido con teclado | Sin violaciones serias de WCAG A/AA; `scrollWidth ≤ innerWidth`; estados con texto | — (no implementado) |

## Regresión

**Ningún caso de esta spec entra hoy en la suite mínima de regresión** de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos), porque no hay implementación.

Cuando la fase 3 se priorice e implemente, los candidatos a la suite mínima son **TC-006** (sala y equipo sin conflicto), **TC-008** (equipo no reservable en mantenimiento, protege BR-007), **TC-012** y **TC-013** (serie recurrente frente a BR-004, BR-014 y BR-017) y **TC-015** (privacidad de la lista de inscritos, BR-008), porque son los que pueden romper comportamiento ya verificado de las specs 002, 003, 005 y 007.

De los catorce escenarios de aceptación de S01 §23, el 10 («Se genera un evento con cupos limitados») **no se puede ejecutar**, y el 11 («Se administra la entrega y devolución de un equipo») solo parcialmente: el circuito existe (`checkIn`, `checkOut`), pero no hay ningún equipo activo que prestar.
