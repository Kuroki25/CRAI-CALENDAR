# Contexto del producto

> Responsabilidad: describir qué es el producto, sus módulos y cómo se mide el éxito. El alcance está en [scope.md](scope.md) y el estado en [project-status.md](project-status.md).

## Qué es

CRAI Reserva es una aplicación web de una sola página. Integra dos módulos:

- **Reservas:** catálogo configurable, disponibilidad en franjas de 15 minutos, reserva con validaciones, aprobación, QR de ingreso, inasistencias, salas en grupo, computadores con código de barras y mantenimiento, administración y dashboard.
- **Experiencia del usuario:**
  - encuestas dinámicas con indicadores CSAT, NPS y CES
  - casos PQRSF con radicado y conversación continua
  - escalamiento y cola de correos
  - análisis de respuestas abiertas
  - planes de acción e informes

**Calendarios CRAI** es una aplicación aparte, con su frontend y su administración, para agendar atención con los funcionarios y consultar los eventos programados (PDR-035). Las dos aplicaciones se presentan desde un **punto de acceso común**, al estilo de LibCal pero con flujos propios (PDR-034). Requisitos en la spec [030](../../specs/030-calendarios-crai-plataforma/spec.md).

Concepto creativo: «Tu espacio para aprender, crear y compartir». Lema: «Encuentra tu espacio. Haz que las ideas sucedan.». Cierre: «CRAI-Biblioteca UAO. Un espacio para aprender, crear y conectar.» Fuente: `references/source-documents/00-contexto-completo-2026-12-03.md` §1.

Regla de oro del proyecto: **nada decorativo ni simulado**. Cada botón hace algo real, cada cifra sale de la base de datos y lo ficticio vive solo en la demo.

## Versiones existentes (al 2026-12-12)

| Versión | Datos | Ingreso | Uso | Snapshot en este paquete |
|---|---|---|---|---|
| Plataforma publicada (estable) | Base compartida del entorno de artefactos de Claude | Cuenta Claude de la persona | Pruebas reales con el catálogo real | `references/original-prototype/version-publicada/plataforma-estable.html` |
| Demo publicada | Ídem, con datos ficticios | Ídem | Presentaciones | `…/version-publicada/demo.html` |
| Prototipo unificado | `localStorage` (runtime local) | Sin ingreso | Evaluar la propuesta de búsqueda unificada | `…/prototipo-unificado/` |
| Paquete descargable | `localStorage` (`runtime-local.js`) | Sin ingreso; barra para cambiar de rol | Revisar sin internet, entregar a TI | `…/paquete-CRAI-Reserva-UAO/` |
| Reserva en GitHub Pages (`app/`) | `localStorage` | Sin ingreso; barra de rol | Revisión pública del prototipo (ADR-013, spec 024) | `app/` |
| Prototipo integrado local | `localStorage` e IndexedDB de cada navegador | Cuentas de demostración (usuario, funcionario, administrador) | Reserva + Calendario CRAI + sesiones de uso de computadores; revisar con el CRAI | **Fuera del repositorio** (`CRAI-App-Local/`); ver [../architecture/integrated-prototype.md](../architecture/integrated-prototype.md) |
| Institucional (objetivo) | PostgreSQL UAO | SSO UAO | Operación real | Solo esquemas en `…/paquete-CRAI-Reserva-UAO/despliegue/` (**no ejecutados**) |

Ninguna versión es todavía de producción institucional. Ver [../architecture/current-architecture.md](../architecture/current-architecture.md).

## Módulos

Estados según [project-status.md](project-status.md).

| Módulo | Usuario | Personal |
|---|---|---|
| Búsqueda y disponibilidad (flujo unificado) | Inicio, buscador, resultados por tipo, vista «Horario del día» | Calendario de reservas |
| Reserva | Recomendaciones obligatorias, formulario, QR, confirmación | Solicitudes pendientes y aprobaciones |
| Mis reservas | Próximas e historial, QR, cancelar, declarar asistentes, reportar falla, evaluar | — |
| Mis datos | Perfil con campo dinámico según el tipo de usuario | Usuarios y caracterización |
| Asistencia | — | Validar QR o código, ingreso y salida, inasistencias, justificaciones, novedades |
| Catálogo y políticas | — | Espacios, puestos y equipos; bloqueos y mantenimiento; catálogo y formularios; políticas; configuración |
| Computadores y mantenimiento | Reportar falla del equipo reservado | Etiquetas Code 128 en PDF, lectura de código, caso de mantenimiento con causas configurables |
| Tu experiencia | Encuesta de experiencia de reserva (por reserva), encuesta general (por secciones), otras encuestas, «Cuéntanos cómo podemos mejorar» | Encuestas, servicios evaluables, resultados |
| PQRSF | Solicitud y Mis solicitudes (radicado CRAI-AAAA-NNNNN) | Quejas y solicitudes, correo y escalamiento |
| Asesorías (prototipo integrado) | Equipo del CRAI con filtros, pedir asesoría, Calendario de actividades e inscripción | Calendario CRAI: agenda, reuniones, servicios, disponibilidad, solicitudes, capacitaciones, contactos |
| Uso de computadores (prototipo integrado) | Iniciar, renovar y finalizar la sesión en el equipo; reportar fallo | Monitoreo de equipos, finalizar sesiones |
| Analítica | — | Dashboard de experiencia, Indicadores y fórmulas, Respuestas abiertas, Planes de acción, Informes (PDF, Excel, CSV), Resultados de experiencia de reservas, Resultados de la encuesta general |

## Necesidades por perfil

| Perfil | Necesita | Qué ve |
|---|---|---|
| Estudiante, egresado, invitado | Encontrar rápido un espacio libre y cumplir las reglas | Inicio, búsqueda, Mis reservas, Tu experiencia, Mis solicitudes |
| Profesor, investigador, administrativo | Reservar salas con más anticipación (14 días) | Lo mismo, con sus límites |
| Atención | Registrar ingresos y resolver en mostrador | Calendario, Reservas y asistencia |
| Responsable | Responder y cerrar casos a tiempo | Quejas y solicitudes, Planes de acción |
| Analista | Medir y proponer mejoras sin datos personales innecesarios | Dashboards e informes |
| Admin y superadmin | Configurar todo | Todas las pestañas según rol |

## Indicadores de éxito

Indicadores **calculados hoy** por el prototipo. Fórmulas en el código: `xInd`, `xRange` en `modulos.js`; `bResumen` en `base.js`.

| Indicador | Definición implementada |
|---|---|
| CSAT | % de respuestas con valor positivo (configurable; por defecto 4 o 5) sobre preguntas con indicador `csat` |
| NPS | % promotores (9 a 10) menos % detractores (0 a 6) |
| CES | Promedio normalizado a escala 1 a 5; distribución fácil, neutro y difícil |
| Reservas | Total, confirmadas, pendientes, canceladas, inasistencias, % de utilización, recursos más reservados, por piso, categoría, tipo de usuario y horario |
| Salas en grupo | Personas declaradas frente a personas que asistieron |
| Casos | Cantidad, pendientes, escalados, resueltos, tiempo promedio de atención |
| Experiencia de reservas | Satisfacción promedio, CSAT, facilidad (CES) por espacio y piso (`fin-reserva.js`, pestaña `xevalres`) |

**Metas:** no existen metas institucionales numéricas en las fuentes (por ejemplo, un CSAT objetivo o una tasa máxima de inasistencia). Están pendientes: ver [../handoff/open-questions.md](../handoff/open-questions.md) Q-012.

## Terminología

El vocabulario fijo está en [../design/ux-guidelines.md](../design/ux-guidelines.md#vocabulario-fijo). Por ejemplo: «Cubículos individuales», no «Puestos individuales»; «Identificación (sin puntos)», no «Código»; «Compromisos de uso» o «recomendaciones», no «Términos y condiciones».
