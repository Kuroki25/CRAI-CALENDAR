# Estado real del proyecto

> Responsabilidad: estado de cada funcionalidad (`F-xx`), separado en sus dimensiones. Corte: **2026-12-04**; especificación y verificación documental al **2026-12-07**; prototipo integrado local (F-26 a F-32) al **2026-12-12**. Si cambia el estado de algo, se actualiza aquí y se agrega una entrada en [../handoff/progress.md](../handoff/progress.md).
>
> La **spec responsable** de cada `F-xx` está en [../../specs/README.md](../../specs/README.md#cobertura-de-las-funcionalidades); aquí no se repite. Las columnas «Probada» y las citas de scripts se leen junto con las salvedades de [../engineering/testing-strategy.md](../engineering/testing-strategy.md): t9, t10, t11 y t12 no son reejecutables.

## Cómo leer los estados

- **Implementada:** existe en el código del prototipo (`references/original-prototype/`).
- **Verificada (prototipo):** probada con Playwright o jsdom en el runtime local o en una copia local de la versión publicada. **No equivale a pruebas de aceptación con usuarios ni a producción.**
  - `Sí`: hay evidencia en `references/verification-evidence/`.
  - `Reportada`: la documentación del 2026-12-03 dice que se probó, pero los scripts no se conservaron.
- **Aprobada:** decisión del equipo CRAI registrada en [product-decisions.md](product-decisions.md).
- **Producción:** ninguna funcionalidad está en producción institucional. La plataforma publicada corre sobre la base del entorno de artefactos de Claude, no sobre infraestructura UAO.

| ID | Funcionalidad | Diseñada | Implementada | Verificada (prototipo) | Aprobada | Pendiente |
|---|---|---|---|---|---|---|
| F-01 | Catálogo configurable (grupos, categorías, ubicaciones, características, recursos) y disponibilidad en franjas de 15 min | Sí | Sí | Reportada | PDR-004, PDR-007 | Vistas semana y mes de la spec original; festivos y cierres |
| F-02 | Reserva: validaciones BR-010…BR-020, código, QR, confirmación | Sí | Sí | Sí (2026-12-04, t25–t28) | Sí | Validación del lado servidor |
| F-03 | Aprobación de capacitaciones y Digicampus | Sí | Sí | Reportada | PDR-006 | — |
| F-04 | Ingreso con QR o código, salida, inasistencias, justificaciones | Sí | Sí. Inasistencias **manuales** (BR-034) | Reportada | Parcial | ¿Liberación automática? (Q-010) |
| F-05 | Cancelación hasta 30 min antes | Sí | Sí (solo interfaz) | Reportada | Sí | Control en servidor |
| F-06 | Salas en grupo: declarados frente a asistentes | Sí | Sí | Reportada | Sí | — |
| F-07 | Computadores 1–40, códigos de barras, etiquetas, mantenimiento | Sí | Sí | Reportada | Sí | 8 códigos (Q-005) |
| F-08 | Administración: recursos, bloqueos, catálogo y formularios, políticas, usuarios y roles, configuración, auditoría | Sí | Sí | Reportada | Sí | Autorización en el servidor y auditoría inmutable, ambas `REQUIRED` en [../engineering/security.md](../engineering/security.md) (SEC-04, SEC-07); las acciones del usuario final no se auditan (Q-045) |
| F-09 | Dashboard de reservas y exportación Excel/CSV | Sí | Sí | Reportada | Sí | — |
| F-10 | Encuestas dinámicas, servicios evaluables, CSAT, NPS, CES | Sí | Sí | Reportada | Sí | — |
| F-11 | Casos con radicado, conversación, escalamiento, cola de correos | Sí | Sí | Reportada | Sí | Envío real (SMTP), plazos (Q-011) |
| F-12 | Respuestas abiertas con clasificación sugerida | Sí | Sí, por **palabras clave** (no IA) | Reportada | Sí | ¿Se requiere IA real? (Q-016) |
| F-13 | Planes de acción (hallazgos y acciones) | Sí | Sí | Reportada | Sí | — |
| F-14 | Informes PDF, Excel y CSV con filtros de catálogos vigentes | Sí | Sí | Sí (t22, t24) | PDR-019 | «Análisis de comentarios» del PDF ignora los filtros (Q-017) |
| F-15 | Recomendaciones de uso obligatorias antes de reservar | Sí | Sí (en el flujo unificado) | Sí (t25–t28) | PDR-011 | — |
| F-16 | Aviso de 10 min, encuesta de experiencia por reserva, panel de resultados | Sí | Sí | Sí (t17, t18) | PDR-012, PDR-015 | Avisos con la página cerrada; ¿solo reservas con ingreso? (Q-009) |
| F-17 | Encuesta general en 10 secciones con perfiles dinámicos | Sí | Sí | Sí (t14–t16) | PDR-013, PDR-014 | Escala de las preguntas 10 a 13 (Q-008); límite semestral (Q-013) |
| F-18 | Perfil sincronizado: «Mis datos», encuestas y formulario de reserva | Sí | Sí | Sí (t19, t20, t26, t27) | PDR-018, PDR-020 | Facultad automática del estudiante (Q-004) |
| F-19 | Íconos «Diligenciar» en Tu experiencia | Sí | Sí | Sí (t18) | PDR-017 | — |
| F-20 | **Flujo unificado de consulta y reserva** (spec 001) | Sí (S05, truncada en §11) | Sí: plataforma estable, demo, paquete y prototipo | Sí (t25, t28) | Instrucción de la usuaria (PDR-023); **aprobación formal PENDING** | Sección 11+ de la especificación de origen; criterios de [../../specs/001-unified-availability/](../../specs/001-unified-availability/spec.md) por validar |
| F-21 | Página de bienvenida | Sí (lienzo) | Parcial, absorbida por F-20 | No | **PROPOSED** (PDR-024) | Aprobación del CRAI |
| F-22 | Plano interactivo por piso | Fase 1 analizada | No | No | PROPOSED (PDR-025) | Planos reales (Q-002) |
| F-23 | Eventos con inscripciones y listas de espera, inventario de equipos, reservas recurrentes | En la spec original | **Parcial**: capacitaciones con inscripción, cupo, lista de espera, asistencia por QR y constancia existen en el Calendario CRAI (F-28, BR-084); en Reserva, no | Parcial (028: inscripción) | — | Reservas recurrentes e inventario en Reserva; priorización |
| F-24 | Integraciones: SSO UAO, PostgreSQL, SMTP o Graph | Esquemas y worker escritos | **No ejecutados** | No | — | Credenciales y autorización de TI (Q-007) |
| F-25 | Paquete descargable con runtime local | Sí | Sí | Sí (Playwright `file://`) | Sí | `LEEME.md` con una tabla mal formada (TD-010) |
| F-26 | **Prototipo integrado**: Reserva y Calendario CRAI en una carpeta local con portada, navegación entre administraciones y tema común | Sí (026) | Sí, en `CRAI-App-Local/` (fuera del repositorio) | Sí (2026-12-11, suites `fusion`, `tema`, `tema_reserva`) | PDR-028 (formal PENDING) | Línea base de Reserva (Q-064); sistemas visuales (Q-069) |
| F-27 | **Asesorías**: directorio de 14 personas con foto, filtros, «Elegir fecha» en el Calendario, confirmación redactada para quien solicita y su constancia | Sí (026, 027) | Sí (prototipo integrado) | Sí (suites `fusion`, `a`, `f`) | PDR-029, PDR-032 | Constancia de autorización de fotos (Q-062); áreas de 6 personas (Q-068); correo real (Q-063) |
| F-28 | **Calendario CRAI**: agenda del personal, servicios y disponibilidad, páginas públicas de reserva, solicitudes con asignación por reglas, capacitaciones e inscripciones, encuestas, sondeos de fecha, contactos, tareas automáticas | Sí (029, as-is) | Sí (aplicación entregada por el equipo) | Parcial: lo que tocan las suites de 026–028 | PDR-028 | Spec 029 sin aprobar; plazo de cancelación (Q-070); festivos (Q-072); integraciones declaradas sin conectar |
| F-29 | **Cuentas y roles de demostración** (usuario, funcionario, administrador), rutas protegidas, invitaciones de personal | Sí (027) | Sí (prototipo integrado, en el navegador) | Sí (suites `b`, `bc`) | PDR-033 | SSO (Q-007); acceso de funcionario a `#admin` (Q-071) |
| F-30 | **Sesiones de uso de computadores**: pantalla del equipo (simulador), renovación, coherencia con reservas, monitoreo del personal | Sí (027) | Sí, **servicio simulado** (ADR-016) | Sí (suites `cde`, `g`) | PDR-033 | Backend y agente reales (`CONTRATO-AGENTE.md`); reglas institucionales (Q-066) |
| F-31 | **Reporte de fallo desde el equipo** con adjuntos de 5 MB, validación de firma, anónimo y escáner | Sí (027) | Sí (prototipo integrado) | Sí (suite `cde`) | PDR-033 | Validación en servidor (SEC-14) |
| F-32 | **Calendario de actividades** en Asesorías: semana/día, agenda, detalle e inscripción | Sí (028) | Sí (prototipo integrado) | Sí (2026-12-11, 41/41) | PDR-031 | Aprobación formal de 028 |
| F-33 | **Calendarios CRAI como plataforma institucional**: agendar atención con funcionarios, consulta de eventos e inscripciones, herramientas del Calendario, notificaciones por correo, integraciones aprobadas, control de acceso y calidad para más de 5.000 usuarios diarios | Especificada y aprobada (030, `APPROVED` 2026-12-13); arquitectura aprobada (ADR-019, ADR-020, ADR-021); versiones en ADR-022 | **En implementación** en `plataforma/`: fase 1 (identidad y permisos, auditoría, catálogo, búsqueda pública y gestión de servicios) | Parcial, entorno local 2026-12-13 (030/AC-006…AC-010, AC-028 en parte) | PDR-034…PDR-043 | Fases de agenda, eventos, correo e integraciones; Dirección de Tecnología (Q-007, Q-052, Q-076, Q-077) |

## Resumen

- **Prototipo integrado (2026-12-09 a 12):** Reserva y el Calendario CRAI funcionan juntos en `CRAI-App-Local/` con cuentas de demostración, sesiones de uso simuladas, reporte de fallos, Asesorías y Calendario de actividades (F-26 a F-32). 198 comprobaciones automáticas pasan. **No está en este repositorio ni publicado.** Ver [../architecture/integrated-prototype.md](../architecture/integrated-prototype.md).

- **Funciona en el prototipo:** el ciclo completo de reserva y el módulo de experiencia, sobre una base de datos compartida que **no es la institucional**.
- **Lo más reciente (2026-12-04):** flujo unificado, perfiles sincronizados, encuestas nuevas y filtros de informes. Hay evidencia de verificación en el prototipo.
- **Bloqueos externos:** planos reales, credenciales de TI, códigos de barras faltantes, relación programa → facultad y decisión del rojo de acción.
- **Riesgos principales:**
  - validaciones solo en cliente
  - reglas de acceso permisivas sobre `ocupacion` y `reservas/{self}`
  - catálogos duplicados en código y base de datos

  Ver [../engineering/security.md](../engineering/security.md) y [../handoff/prototype-inventory.md](../handoff/prototype-inventory.md).
