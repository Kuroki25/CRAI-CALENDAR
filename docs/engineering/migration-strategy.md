# Estrategia de evolución del prototipo

> Responsabilidad: cómo pasar del prototipo al desarrollo profesional **sin perder conocimiento ni comportamiento**. Este documento no ejecuta la migración ni elige el stack (ADR-006). La clasificación de los elementos está en [../handoff/prototype-inventory.md](../handoff/prototype-inventory.md).

## Qué se mantiene

| Dimensión | Se conserva | Referencia |
|---|---|---|
| Funcionalidades | Todo lo marcado como implementado en [../product/project-status.md](../product/project-status.md) (F-01…F-20, F-25) | Project status |
| Reglas | BR-001…BR-060, con sus mensajes al usuario | [../product/business-rules.md](../product/business-rules.md) |
| Experiencia | Flujo unificado (spec 001), recomendaciones obligatorias, perfil sincronizado, encuestas por pasos y secciones | [../design/user-flows.md](../design/user-flows.md) |
| Identidad | Tokens, tipografía, logo, ilustraciones y fotos originales | [../design/brand-identity.md](../design/brand-identity.md), `references/brand-assets/` |
| Componentes con comportamiento propio | Buscador unificado, filas de tipo con expansión, grilla con franjas y selección, combobox de perfil, modal de recomendaciones, modal de evaluación, panel de reserva | [../design/component-inventory.md](../design/component-inventory.md) |
| Textos | Mensajes, vocabulario fijo, preguntas de las encuestas | Código y [../design/ux-guidelines.md](../design/ux-guidelines.md) |

## Datos que requieren migración

| Datos | Origen | Destino | Nota |
|---|---|---|---|
| Catálogo (ubicaciones, grupos, categorías, características, recursos, tipos de usuario, configuración) | `datos/catalogo.json` | Tablas de `crai_reserva_schema.sql` | Conservar los ID (`c-sala-grupal`, `r-pc-01`…): las encuestas y los informes los referencian |
| Servicios, categorías de servicio, encuestas | `datos/catalogo.json`, colección `encuestas` | `crai_experiencia_schema.sql` | Incluir `secciones`, `cond`, `versionPreguntas` (faltan en el SQL) |
| Catálogos de perfil | `datos/catalogos-encuesta.json` | Tablas administrables nuevas | Resolver primero TD-001 y Q-020 |
| Códigos de barras | `datos/computadores-codigos.csv` | `recursos` | 8 pendientes (Q-005) |
| Reservas, respuestas, casos y perfiles de la versión publicada | Base del entorno de artefactos | **Decisión pendiente** (Q-019) | Son datos de prueba con personas reales, no históricos institucionales; no migrarlos por defecto |
| Datos de la demo | Generador | **No se migran** | Ficticios |
| Personas, áreas y servicios del prototipo integrado | `CRAI-App-Local/fusion/datos-crai.js` | Tablas administrables de equipo, áreas y servicios | Conservar los ID (`eq-*`, `area-*`, slugs de servicio): están en enlaces y reservas. Fotos solo con la constancia de Q-062 |
| Datos del Calendario CRAI (servicios, reuniones, capacitaciones, inscripciones, solicitudes, contactos, encuestas) | `localStorage` `crai-datos` de cada navegador | **Por decidir** con ADR-006 | Hoy son de prueba y viven en un solo navegador; modelo en [../architecture/data-model.md](../architecture/data-model.md#3-prototipo-integrado-local-calendario-crai-y-capa-fusion) |
| Cuentas y sesiones de uso | `crai-cuentas-demo`, `crai-uso-*` | **No se migran** | Ficticias; en producción, SSO (Q-007) y el backend de `CONTRATO-AGENTE.md` |

## Diferencias entre prototipo y producción

| Aspecto | Prototipo | Producción (requisito) |
|---|---|---|
| Autenticación | Cuenta del entorno de artefactos, ninguna (local) o cuentas de demostración (prototipo integrado) | SSO UAO |
| Autorización | Rol calculado en el cliente; reglas de acceso amplias | Roles en el servidor con permiso mínimo |
| Validación de reservas | Cliente (`validar`) + *lease* | Servidor, con transacción y restricción de exclusión |
| Persistencia | Documentos JSON | PostgreSQL (esquemas preparados) |
| Correo | Cola sin envío | Worker SMTP o Graph |
| Avisos | Solo con la página abierta | Correo y notificaciones del servidor |
| Auditoría | Documento diario editable por el personal | Registro inmutable |
| Pruebas | Scripts manuales de la sesión | Suite versionada en CI |

## Transición incremental (propuesta)

`PROPOSED`. Cada paso se especifica como una spec SDD propia, con su plan, tareas y verificación (ver [development-workflow.md](development-workflow.md)).

1. **Línea base de comportamiento.** Convertir los recorridos verificados (t17–t28) en una suite de regresión versionada contra el prototipo. Sin esto no se puede demostrar equivalencia.
2. **Única fuente de verdad de catálogos** (TD-001), todavía dentro del prototipo.
3. **Decisión de stack** (ADR-006) con TI. Aprobado el 2026-12-13: backend NestJS modular compartido por Reservas CRAI y Calendarios CRAI y PostgreSQL con esquemas por módulo (ADR-019, ADR-021); frontend de Calendarios con React (ADR-020). Falta el frontend de Reservas CRAI.
4. **Servicio de reservas en el servidor**: disponibilidad, validación BR-010…BR-021 y creación transaccional. La interfaz actual lo consume a través de la frontera `claude.use('db')` adaptada (ADR-003) o de una API.
5. **Autenticación y autorización institucional.**
6. **Experiencia del usuario en el servidor**: encuestas, casos, radicado y cola de correos con el worker.
7. **Retiro del runtime local** en producción (se conserva para la demo).
8. **Interfaz:** decidir si se refactoriza el JS existente o se reimplementa por componentes. En ambos casos se exige el mismo comportamiento. La propuesta de ADR-020 (React) implica reimplementar (ADR-019, conflicto C-5).

## Criterios de equivalencia funcional

Una pieza migrada es equivalente cuando:

1. Pasa los mismos escenarios de [testing-strategy.md](testing-strategy.md) que el prototipo (mismos datos de entrada y mismos resultados).
2. Produce **los mismos mensajes** al usuario en las validaciones BR-010…BR-021.
3. Calcula **los mismos indicadores** (CSAT, NPS, CES, utilización) sobre el mismo conjunto de datos, con diferencia 0.
4. Conserva los ID del catálogo y los formatos de código (`CR-…`, `CRAI-AAAA-NNNNN`, `fr-<código>`).
5. No reduce la accesibilidad (mismos `aria-*`, foco y alternativas a la grilla).
6. La revisión visual frente a las capturas de `references/screenshots/estado-actual/` no muestra diferencias no aprobadas.

## Riesgos de regresión

- Romper la cadena de envoltorios al cambiar el orden de carga (R-05).
- Perder la sincronización del perfil entre «Mis datos», encuestas y reserva (BR-059).
- Mostrar «disponible» antes de que llegue la ocupación (regla 6 de [../architecture/shared-state.md](../architecture/shared-state.md)).
- Ajustar duraciones en silencio.
- Exponer quién reservó en vistas públicas (BR-008).

## Decisiones pendientes que bloquean

ADR-006 (stack), Q-007 (TI), Q-019 (datos publicados), Q-020 (lista de programas) y Q-001 (aprobación del flujo unificado). Para Calendarios CRAI, además, las versiones de ADR-020 (030/T-004) y el alojamiento con la Dirección de Tecnología (Q-076, Q-077).
