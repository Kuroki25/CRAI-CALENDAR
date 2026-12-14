# Registro de decisiones técnicas (ADR)

> Responsabilidad: decisiones técnicas tomadas (de forma explícita o implícita en el código) y las pendientes. Las de producto están en [../product/product-decisions.md](../product/product-decisions.md).
>
> **Estados:**
> - `ACCEPTED (prototipo)`: vale para el prototipo y no compromete producción.
> - `PROPOSED`: propuesta sin aprobar.
> - `PENDING`: decisión necesaria y aún no tomada.
> - `SUPERSEDED`: reemplazada.
>
> Para registrar una nueva, se agrega una fila y una sección con contexto, decisión y consecuencias.

| ID | Decisión | Estado |
|---|---|---|
| ADR-001 | SPA en HTML, CSS y JS sin framework ni compilación | ACCEPTED (prototipo) |
| ADR-002 | Navegación por fragmento `#ruta` | ACCEPTED (prototipo) |
| ADR-003 | Capa de runtime `claude.use()` como frontera de datos | ACCEPTED (prototipo); base para la migración |
| ADR-004 | Ocupación por recurso y fecha en franjas de 15 min, con *lease* | ACCEPTED (prototipo); producción: reemplazar (ADR-006) |
| ADR-005 | Extensión de la base envolviendo funciones globales | ACCEPTED (prototipo); deuda TD-003 |
| ADR-006 | **Stack y arquitectura de producción** | **Resuelto en backend y datos por ADR-021** (2026-12-13); alojamiento y operación: Dirección de Tecnología (Q-007, Q-076, Q-077) |
| ADR-007 | Librerías por CDN con versión fija; códigos de barras Code 128 propios | ACCEPTED (prototipo) |
| ADR-008 | Correos por cola + worker de servidor; nunca desde el cliente | ACCEPTED |
| ADR-009 | Catálogos de perfil incrustados en el JS (`perfil-encuesta.js`) | ACCEPTED de facto; **revisar** (TD-001) |
| ADR-010 | Datos ficticios solo en la demo (identificador `DEMO_UID`, generador) | ACCEPTED |
| ADR-011 | Versión de la aceptación de recomendaciones (`version:'2026-12'`) y de preguntas (`versionPreguntas`) guardada con cada registro | ACCEPTED |
| ADR-012 | `recomendaciones.js` reemplazado por las recomendaciones del flujo unificado | SUPERSEDED (2026-12-04) |
| ADR-013 | GitHub Pages como alojamiento del prototipo para pruebas, sin decidir el stack de producción | PROPOSED (2026-12-07) |
| ADR-014 | Capa de integración `fusion/` sobre Reserva y el Calendario CRAI: envolver, fuente única `datos-crai.js` con siembra versionada y puente de solo lectura | ACCEPTED (prototipo integrado, 2026-12-09) |
| ADR-015 | Un script del Calendario se carga **antes** de su JS propio (`ruta-temprana-calendario.js`) | ACCEPTED (prototipo integrado, 2026-12-11) |
| ADR-016 | Sesiones de uso de computadores como servicio simulado en el navegador con la forma del contrato del backend (`CONTRATO-AGENTE.md`) | ACCEPTED (prototipo integrado); producción: ADR-006 |
| ADR-017 | Cuentas y roles de demostración en el navegador (PBKDF2-SHA256), sin SSO | ACCEPTED (prototipo integrado); producción: SSO (Q-007) |
| ADR-018 | Adjuntos en IndexedDB y librerías de Reserva servidas en local (`vendor/`), sin CDN | ACCEPTED (prototipo integrado) |
| ADR-019 | **Arquitectura propuesta para Calendarios CRAI:** frontend separado, backend NestJS como monolito modular con capas hexagonales, API sin estado de sesión y PostgreSQL | **APPROVED (2026-12-13, responsable del producto)**; ampliada por ADR-021 |
| ADR-020 | **Tecnologías propuestas para Calendarios CRAI:** React, TypeScript, Tailwind, Radix, FullCalendar, React Hook Form, Zod, TanStack Query, NestJS, TypeORM, REST/OpenAPI, Vitest, Jest, Playwright | **APPROVED (2026-12-13, responsable del producto)**; versiones por fijar (030/T-004) |
| ADR-021 | **Plataforma compartida de Reservas CRAI y Calendarios CRAI:** identidad e inicio de sesión comunes, permisos propios de cada aplicación, backend NestJS modular compartido, PostgreSQL con esquemas por módulo e infraestructura compartida al inicio | **APPROVED (2026-12-13, responsable del producto)** |

## ADR-001 · SPA sin framework

- **Contexto:** el prototipo se construyó y se publica dentro del entorno de artefactos de Claude, un solo HTML con capacidades `db`, `user`, `assets` y `downloads`. Debe funcionar también como paquete abierto con doble clic.
- **Decisión:** JavaScript clásico con estado global y plantillas de texto.
- **Consecuencias:**
  - (+) cero dependencias de compilación, fácil de inspeccionar y entregar;
  - (−) sin tipado, sin módulos ni pruebas unitarias aisladas, con acoplamiento por variables globales.
- **No implica** que producción use la misma tecnología (ADR-006).

## ADR-003 · Frontera de runtime

- **Decisión:** toda E/S pasa por `claude.use(name)`.
  - En la versión publicada la provee el entorno.
  - En local, `runtime-local.js`.
  - Para la institución, «basta con implementar esa misma interfaz sobre la API institucional» (`documentacion.html` §9).
- **Consecuencias:** permite reemplazar la persistencia sin tocar la interfaz.
- **Matiz:** las reglas de negocio están en el cliente, así que **no basta** con cambiar la capa de datos para tener seguridad: hay que mover la validación al servidor (ver [../engineering/migration-strategy.md](../engineering/migration-strategy.md)).

## ADR-004 · Ocupación y concurrencia

- **Decisión:** el documento `ocupacion/{recurso}__{fecha}` es el índice de disponibilidad.
  - El *lease* (1,2 s, hasta 10 intentos) serializa las escrituras sobre un recurso y fecha.
  - `claim` verifica y escribe las franjas.
  - La reserva se guarda después; si falla, se ejecuta `release`.
- **Consecuencias:**
  - (+) disponibilidad rápida y en tiempo real para todos;
  - (−) dos escrituras no atómicas;
  - (−) depende de que el cliente respete el protocolo;
  - (−) las reglas de acceso permiten escribir en `ocupacion` a cualquier usuario autenticado.
- **Para producción:** la restricción de exclusión de PostgreSQL ya está en el SQL preparado.

## ADR-006 · Stack de producción (PENDING)

**No se elige un stack en este paquete** (instrucción S12 §11).

Insumos para la evaluación:
- El SQL preparado supone PostgreSQL con `btree_gist`. Las políticas RLS usan `auth.uid()`, que es la convención de Supabase.
- El worker de correo supone Node 18+, `pg` y `nodemailer`, o Microsoft Graph.
- Autenticación: SSO UAO, protocolo desconocido (Q-007).
- Alojamiento: definido por TI (Q-007).

Criterios propuestos:
- validación de reservas en el servidor y transaccional;
- RLS o autorización equivalente;
- compatibilidad con SSO UAO;
- conservación de la interfaz y el comportamiento existentes (equivalencia funcional);
- capacidad del equipo de TI para operar la plataforma.

Requiere la aprobación del equipo y de TI. Se registra como ADR nuevo.

**Propuesta recibida (2026-12-12):** ADR-019 y ADR-020 para Calendarios CRAI. **Actualización (2026-12-13):** el responsable del producto las aprobó y ADR-021 fija el backend y los datos compartidos de las dos aplicaciones. Siguen pendientes el alojamiento y la operación, que define la Dirección de Tecnología (Q-007, Q-076, Q-077).

## ADR-009 · Catálogos de perfil en el código

- **Contexto:** la usuaria entregó listas de 98 programas, 6 facultades y 29 dependencias (S08, S11). Se incrustaron en `perfil-encuesta.js` desde `datos/catalogos-encuesta.json`.
- **Problema:**
  - contradice «No dejar categorías escritas en el código» (S01 §17);
  - duplica la colección `programas` (75) y `FACS` (4);
  - la administración no puede editarlas.
- **Propuesta (PROPOSED):** migrar los tres catálogos a colecciones administrables, como única fuente de verdad, y retirar las copias en el código. Requiere decidir cuál lista de programas es la institucional (Q-020).

## ADR-013 · Alojamiento del prototipo en GitHub Pages

- **Estado:** PROPOSED (2026-12-07). Pendiente de que el equipo CRAI confirme que el prototipo puede tener una URL pública.
- **Contexto:** el prototipo solo se podía ver abriendo archivos por `file://` o publicándolo en el entorno de artefactos de Claude, que exige cuenta. El CRAI necesita una URL para revisarlo y hacer pruebas en vivo. Es un sitio estático, sin servidor ni base de datos.
- **Decisión:** publicar la carpeta `app/` en GitHub Pages mediante un flujo de GitHub Actions, con una comprobación previa que bloquea la publicación si detecta datos personales (`app/verificar-publicacion.sh`).
- **Alcance, y lo que esta decisión NO es:**
  - **No decide el stack de producción.** Eso es **ADR-006**, que sigue `PENDING`. GitHub Pages sirve archivos estáticos y no puede alojar la validación en el servidor que exige la spec 023; ninguna de las dos cosas se resuelve aquí.
  - No convierte el prototipo en producción: no hay autenticación, ni base compartida, ni correo. Siguen vigentes R-01, R-02 y SEC-01…SEC-04.
  - No publica la documentación: el flujo sube **solo** `app/`.
- **Consecuencias:**
  - (+) una URL para revisar y probar, sin instalar nada ni iniciar sesión;
  - (+) el despliegue es reproducible y queda versionado;
  - (+) obliga a un control explícito de datos personales antes de cada publicación;
  - (−) el sitio es **público**: cualquiera con la URL lo ve, y eso pesa sobre SEC-06, SEC-09 y Q-019;
  - (−) cada visitante tiene sus propios datos en su navegador, así que **no** se puede probar la concurrencia entre dos personas (`001/TC-020`, Q-056);
  - (−) sin servidor, las reglas siguen validándose solo en el cliente (TD-006).
- **Alternativas consideradas:** seguir solo con `file://` (no permite pruebas remotas) y seguir solo en el entorno de artefactos (exige cuenta de Claude y no es institucional).
- **Reversible:** desactivar Pages retira la URL; no afecta al código ni a los datos.

## ADR-014 · Capa de integración `fusion/`

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-09). Specs 026, 027, 028.
- **Contexto:** el equipo entregó dos aplicaciones independientes (Reserva, 26 módulos; Calendario CRAI, un archivo de ~4.700 líneas) que comparten personas y servicios, con la «regla fundamental» de no cambiar ninguna (026/FR-002).
- **Decisión:** una carpeta `fusion/` que extiende ambas **desde fuera**, con el patrón de ADR-005 aplicado entre aplicaciones. A los `index.html` solo se agregan etiquetas `<script>`/`<link>`. Personas, áreas y servicios viven en un solo archivo de datos (`datos-crai.js`) que se siembra en el Calendario con versión (`versionSemilla`) y sin pisar lo editado (`editadoPorCRAI`). Reserva lee los datos del Calendario con `puente.js`, que **nunca escribe**.
- **Consecuencias:**
  - (+) una versión nueva de cualquiera de las dos se puede reemplazar sin perder lo añadido, si conserva los nombres de sus funciones;
  - (+) una sola fuente de personas y servicios (TD-001 no crece);
  - (−) la cadena de envolturas cruza dos bases de código ajenas y depende de nombres globales (TD-003, TD-018);
  - (−) no hay base compartida: la coherencia entre las dos se logra leyendo `localStorage` del otro.
- **Alternativas:** fusionar el código en una sola aplicación (rompe la regla del equipo); un iframe (no comparte sesión ni tema).

## ADR-015 · Script temprano en el Calendario

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-11). Spec 028.
- **Contexto:** el Calendario lee el fragmento de la URL de forma síncrona al arrancar y, si no reconoce la ruta, manda al asistente «Cuéntanos quién eres». Los scripts de `fusion/` se cargan al final y llegan tarde para `#inscripciones-<id>`.
- **Decisión:** `ruta-temprana-calendario.js` se carga como **primera** etiqueta: si la ruta es `#inscripciones-<id>`, la cambia por `#inscripciones` con `history.replaceState` y anota el id; `fusion-calendario.js` abre el formulario y restaura el hash. Es la única excepción al «todo al final».
- **Consecuencias:** (+) el enlace directo funciona sin editar el Calendario; (−) un paso más en el orden de carga (R-05).

## ADR-016 · Servicio simulado de sesiones de uso

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-10). Spec 027.
- **Decisión:** `sesiones-uso.js` implementa en el navegador las operaciones del backend descrito en `CRAI-App-Local/CONTRATO-AGENTE.md` (`iniciar`, `renovar`, `finalizar`, `latido`, `reporte`, `monitoreo`…) con respuestas `{ok, error, codigo}`, una sola autoridad del tiempo y exclusión por equipo y persona. Se rotula **SIMULADOR** en la interfaz.
- **Consecuencias:** (+) la interfaz no cambia cuando llegue el servidor real; (−) el tiempo y el estado se pueden editar desde el navegador (SEC-13). Producción: ADR-006, Q-066.

## ADR-017 · Cuentas de demostración en el navegador

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-10). Spec 027.
- **Decisión:** cuatro cuentas ficticias con roles `usuario`, `funcionario` y `admin`. Contraseñas derivadas con PBKDF2-SHA256 (120 000 iteraciones, sal por cuenta), comparación de tiempo constante, sesión de 120 min, bloqueo de 60 s tras 5 intentos, invitaciones de un solo uso.
- **Consecuencias:** (+) permite probar permisos por rol; (−) todo está en `localStorage` (SEC-11, SEC-12). Producción: SSO institucional (Q-007).

## ADR-018 · Adjuntos en IndexedDB y librerías locales

- **Estado:** ACCEPTED (prototipo integrado, 2026-12-10). Spec 027.
- **Decisión:** los adjuntos (hasta 5 MB) se guardan en IndexedDB (`crai-adjuntos`) y se sirven como `/_blob/<id>`; `localStorage` no alcanzaba. Reserva local carga sus librerías desde `vendor/` y la fuente desde `vendor/fuentes.css` (en `app/` siguen por CDN, ADR-007).
- **Consecuencias:** (+) adjuntos reales de 5 MB y pruebas sin red; (−) dos formas de cargar librerías entre `app/` y el prototipo integrado (Q-064).

## ADR-019 · Arquitectura propuesta para Calendarios CRAI

- **Estado:** `APPROVED` (2026-12-13, responsable del producto; Q-080). Propuesta el 2026-12-12. ADR-021 la amplía a las dos aplicaciones. El alojamiento y la operación los define la Dirección de Tecnología. Spec [030](../../specs/030-calendarios-crai-plataforma/spec.md).
- **Fuente:** `CONV-2026-12-12` (propuesta técnica del equipo).
- **Contexto:** Calendarios CRAI será usado por miles de usuarios (totales, no concurrentes: Q-074) para consultar actividades y por el personal para administrarlas. El prototipo guarda todo en el navegador y carga los datos completos (029; SEC-11…SEC-13), así que no sirve como base de producción. Se necesita crecer en usuarios, actividades e integraciones, rendir en picos, validar en el servidor (spec 023) y evolucionar por SDD.
- **Decisión propuesta:**
  1. **Frontend separado del backend**, al menos de forma lógica. Cada aplicación (Reservas CRAI, Calendarios CRAI) tiene su frontend y su administración, con un punto de acceso común (PDR-034).
  2. **Backend NestJS como monolito modular.** Módulos candidatos validados en [030/plan.md](../../specs/030-calendarios-crai-plataforma/plan.md#validación-de-los-módulos-candidatos-contra-el-dominio): Actividades, Consulta del calendario, Acceso y permisos, Auditoría; Integraciones y Notificaciones solo si entran al alcance (Q-079).
  3. **Capas hexagonales dentro de cada módulo**, proporcionales a su complejidad: dominio (conceptos y reglas), aplicación (casos de uso y puertos), infraestructura (persistencia e integraciones), presentación (controladores HTTP y DTO).
  4. **Contratos explícitos entre módulos**; ningún módulo modifica directamente las tablas de otro.
  5. **API sin estado local de sesión**, lista para varias réplicas detrás de un balanceador.
  6. **PostgreSQL** con migraciones versionadas e índices definidos según las consultas medidas.
  7. **Microservicios solo como evolución**, cuando haya necesidades demostradas de despliegue, escalado u operación independientes.
  8. Redis, colas dedicadas, Kubernetes o infraestructura distribuida **no** son requisitos: se incorporan solo con una necesidad medida.
- **Alternativas consideradas:**

  | Alternativa | A favor | En contra |
  |---|---|---|
  | Mantener la SPA sin framework (ADR-001) y agregarle un backend | Conserva el código y la interfaz | El Calendario es un archivo de ~4.700 líneas (TD-018); difícil de probar y de mantener por módulos |
  | Base de datos como servicio con RLS (la convención `auth.uid()` del SQL preparado) | Aprovecha el SQL ya escrito | Ata la autorización a un proveedor; depende de lo que TI permita (Q-007) |
  | **Monolito modular con capas hexagonales** (propuesta) | Un despliegue, límites claros, evoluciona a servicios si hace falta | Exige disciplina de límites; reimplementar la interfaz |
  | Microservicios desde el inicio | Escalado independiente | Costo operativo sin necesidad demostrada; no hay datos de carga (Q-074) |

- **Consecuencias:**
  - (+) límites de módulo explícitos y comprobables, reglas en el servidor (cierra TD-006 y R-01 para el Calendario), escalado horizontal de la API;
  - (+) las librerías se empaquetan con el frontend, lo que resuelve el problema de CDN sin SRI de ADR-007 para esta plataforma;
  - (−) la interfaz se **reimplementa**: exige la suite de equivalencia (spec 022) y los criterios de [migration-strategy.md](../engineering/migration-strategy.md#criterios-de-equivalencia-funcional);
  - (−) el equipo y TI deben poder operar Node, NestJS y PostgreSQL (Q-080).
- **Conflictos con decisiones vigentes** (se registran; no se resuelven en silencio):

  | # | Decisión vigente | Conflicto | Impacto |
  |---|---|---|---|
  | C-1 | ADR-006 `PENDING`; S12 §11 «No se elige un stack en este paquete»; constitución, art. 17 | Esta propuesta elige arquitectura y stack | Queda `PROPOSED`; ninguna spec puede implementarse sobre ella hasta ratificarla **Resuelto (2026-12-13):** aprobada (Q-080). |
  | C-2 | **PDR-002** (APPROVED): «Una sola aplicación… No crear aplicaciones independientes». **Actualización 2026-12-12:** PDR-034 resuelve lo funcional (dos aplicaciones con acceso común); lo técnico sigue en Q-082 | Si Calendarios CRAI fuera una aplicación independiente (Q-073), contradice PDR-002; PDR-028 unió Reserva y el Calendario solo en un prototipo local | Decidido como PDR-034, que precisa PDR-002. Lo técnico sigue pendiente (Q-082). Cambia autenticación (SSO común o propio), despliegue (uno o varios), datos (base compartida, esquemas separados o bases separadas) e integraciones (contratos entre aplicaciones) **Resuelto (2026-12-13) por ADR-021.** |
  | C-3 | SQL preparado con RLS sobre `auth.uid()` (convención de Supabase; 020/FR-004, 023/FR-007) y esquemas escritos a mano | Con una API NestJS la autorización vive en la API; TypeORM maneja sus propias migraciones | Decidir si se conserva RLS (con la identidad pasada por la API a cada transacción) como defensa adicional o si la autorización queda solo en la API. Los scripts SQL se convierten en migraciones iniciales; las restricciones `EXCLUDE USING gist` y los triggers se conservan como SQL en las migraciones |
  | C-4 | ADR-003: la frontera de datos es `claude.use()`; paso 4 de la migración: consumir el servidor por esa frontera adaptada o por una API | La propuesta usa REST/OpenAPI | El frontend nuevo no usa `claude.use()`; el prototipo lo conserva |
  | C-5 | ADR-001 (SPA sin framework, solo para el prototipo); paso 8 de la migración: refactorizar o reimplementar | React implica reimplementar | Se aplican los criterios de equivalencia y la constitución, art. 2 y 4 |
  | C-6 | Q-069: Reserva y el Calendario tienen sistemas visuales distintos | Tailwind necesita un solo conjunto de tokens | Los tokens se toman de [design-system.md](../design/design-system.md) después de Q-069; no se rediseña |
  | C-7 | ADR-008: worker de correo con Node 18+, `pg` y `nodemailer` | Puede quedar como proceso aparte o como módulo Notificaciones | Verificar la versión de Node con soporte vigente al ratificar; depende de Q-079 |
  | C-8 | Spec 029: el Calendario actual incluye reuniones, inscripciones, cupos, recurrencia de eventos y solicitudes | La lista de módulos candidatos no los incluye | No se agregan sin requisito (Q-078) |

- **Condiciones para revisarla:** Q-082 decide que Reservas CRAI y Calendarios CRAI no comparten backend ni base de datos, con despliegues separados; las pruebas de carga (030/NFR-018) muestran un cuello de botella que la arquitectura no resuelve con réplicas; un módulo necesita escalado, despliegue u operación independientes demostrados; TI no puede operar el stack; una integración institucional impone otra plataforma.

## ADR-021 · Plataforma compartida de Reservas CRAI y Calendarios CRAI

- **Estado:** `APPROVED` (2026-12-13, responsable del producto). Fuente: CONV-2026-12-13 (respuesta a Q-082). Amplía ADR-019 y resuelve ADR-019 C-2.
- **Contexto:** PDR-034 fijó dos aplicaciones con acceso común, pero no si compartían identidad, backend, datos o infraestructura.
- **Decisión:**
  1. **Identidad compartida.** Las dos aplicaciones comparten la identidad y el inicio de sesión: el funcionario ingresa una vez y navega entre ambas mientras su sesión esté vigente. Usuarios, credenciales y recuperación de cuenta se gestionan de forma centralizada. La integración con el proveedor institucional de identidad se define con la Dirección de Tecnología (Q-007).
  2. **Permisos propios.** Cada aplicación tiene su dashboard y verifica sus permisos. Tener acceso a Reservas no concede acceso administrativo a Calendarios, ni al revés.
  3. **Datos.** Se comparten las capacidades institucionales comunes: identidad, autenticación, datos básicos de usuarios y funcionarios, y los catálogos que se definan como transversales. Cada dato compartido tiene **una sola fuente responsable**; ninguna aplicación mantiene una copia editable propia. Reservas administra espacios, recursos y sus reservas; Calendarios administra servicios, disponibilidad de funcionarios, citas y eventos.
  4. **Backend y base de datos.** Un backend NestJS modular compartido y PostgreSQL con esquemas separados: módulos institucionales comunes, módulos de Reservas y módulos de Calendarios. Cada módulo es responsable de sus datos y expone operaciones mediante contratos explícitos.
  5. **Infraestructura.** Compartida al inicio. Separar físicamente un componente depende de necesidades comprobadas de capacidad, seguridad u operación.
  6. **Reutilización.** Antes de implementar se revisa lo existente, para no crear servicios, tablas ni registros equivalentes.
- **Consecuencias:** (+) una sola identidad y una sola fuente por dato compartido; (+) un despliegue para las dos aplicaciones; (−) un cambio en un módulo común afecta a ambas aplicaciones y exige pruebas de las dos; (−) Reservas CRAI necesita reimplementar su backend, hoy simulado en el navegador (ADR-003).
- **Pendiente:** alojamiento, operación, disponibilidad, RPO y RTO (Dirección de Tecnología: Q-076, Q-077); frontend de Reservas CRAI (ADR-006).

## ADR-020 · Tecnologías propuestas para Calendarios CRAI

- **Estado:** `APPROVED` (2026-12-13, responsable del producto; Q-080). Propuestas el 2026-12-12. **No se fijan versiones:** al ratificar se eligen las versiones con soporte vigente y compatibles entre sí, verificándolas en la documentación oficial de cada proyecto (030/T-004).
- **Fuente:** `CONV-2026-12-12`.

| Capa | Propuesta | Hoy (prototipo) | Diferencia y condición |
|---|---|---|---|
| Frontend | React y TypeScript | JS clásico sin framework (ADR-001) | Reimplementación (ADR-019 C-5) |
| Interfaz | Tailwind CSS y componentes basados en Radix | CSS propio con tokens (`design-system.md`) | Los tokens institucionales se trasladan sin cambios de identidad (constitución, art. 3; Q-069). Validar la accesibilidad de cada componente contra art. 5 |
| Calendario | FullCalendar | Vistas propias (Calendario CRAI y 028) | **Validar** que las vistas necesarias (semana, día, agenda, móvil) estén en la edición que se pueda usar y revisar su licencia |
| Formularios | React Hook Form y Zod | Validación propia en el cliente | Los esquemas de validación del cliente **no** reemplazan la del servidor (023; `security.md`) |
| Estado remoto | TanStack Query | Lectura directa del almacenamiento | La caché del cliente respeta permisos y se invalida al editar (030/NFR-005) |
| Backend | NestJS | No hay (simulado en el navegador, ADR-016) | ADR-019 |
| Persistencia | PostgreSQL y TypeORM | Documentos JSON; SQL preparado sin ejecutar | ADR-019 C-3 |
| Contratos | REST y OpenAPI | `claude.use()` (ADR-003) | ADR-019 C-4 |
| Pruebas | Vitest (frontend), Jest (backend), Playwright (recorridos) | Playwright en las suites 026–028 | Playwright se conserva; las herramientas de carga y accesibilidad se eligen en el plan de pruebas |

- **Consecuencias:** (+) tipado de extremo a extremo y contratos verificables; (−) más dependencias que vigilar (constitución, art. 6: versión exacta y avisos de seguridad).
- **Condiciones para revisarla:** igual que ADR-019, más cualquier restricción de licencias o de soporte que aparezca al verificar versiones.

## ADR-022 · Versiones fijadas y estructura de `plataforma/`

- **Estado:** `PROPOSED` (2026-12-13): en uso en `plataforma/`, pendiente de revisión del equipo. Aplica lo que ADR-020 dejó para T-004 (fijar versiones) y ajusta una herramienta de pruebas. Fuente: `CODE` (`plataforma/api/package.json`, `plataforma/calendarios-web/package.json`) y la documentación oficial de cada proyecto consultada ese día.
- **Contexto:** ADR-020 aprobó las tecnologías sin versiones. Al fijarlas aparecieron dos incompatibilidades: NestJS 12 se distribuye solo como módulos ES, y TypeScript 7 aún no es compatible con `@nestjs/swagger`.
- **Decisión:**
  1. **Estructura.** `plataforma/api` (backend compartido de ADR-021, esquemas `comun` y `calendarios`) y `plataforma/calendarios-web` (frontend de Calendarios CRAI), cada uno con su `package.json` y `npm`. `plataforma/docker-compose.yml` levanta PostgreSQL **solo para desarrollo y pruebas**: la infraestructura la define la Dirección de Tecnología (PDR-041).
  2. **Versiones exactas** (sin `^` ni `~`); Node.js ≥ 24.9.

     | Capa | Paquetes y versiones |
     |---|---|
     | Backend | NestJS 12.6.3 (ESM, imports con `.js`), `@nestjs/typeorm` 12.0.3, TypeORM 1.1.4, pg 8.23.1, `@nestjs/jwt` 12.0.5, `@nestjs/swagger` 12.1.3, class-validator 0.15.1, class-transformer 0.5.1, helmet 9.0.0, cookie-parser 1.4.7 |
     | Base de datos | PostgreSQL 17 (imagen `postgres:17-alpine` en desarrollo) |
     | Frontend | React 19.3.1, react-router 8.5.4, TanStack Query 5.108.7, react-hook-form 7.93.0, zod 4.6.7, `@hookform/resolvers` 7.0.16, `@radix-ui/react-dialog` 1.3.4, Tailwind CSS 4.3.5, `@fontsource-variable/dm-sans` 5.3.1 (fuente servida localmente, sin CDN) |
     | Herramientas | TypeScript 6.0.3, Vite 8.4.2, Vitest 5.1.2, jsdom 31.3.0, Testing Library; Playwright para recorridos (fuera del repositorio, `PW=`) |

  3. **Vitest también en el backend** (ADR-020 decía Jest): Jest no carga NestJS 12 sin transformaciones adicionales de ESM. Una sola herramienta de pruebas para las dos partes.
  4. **TypeScript 6.0.3**, no 7, hasta que `@nestjs/swagger` lo soporte.
  5. **Sin telemetría externa:** no se incluye `@nestjs/observe`, que envía datos a un servicio de terceros.
  6. **Identidad provisional:** correo y contraseña con scrypt (`node:crypto`) y sesión JWT en cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción. Los permisos se leen de la base en cada petición. Se reemplaza por el proveedor institucional cuando la Dirección de Tecnología lo defina (Q-007), sin cambiar los permisos por aplicación de ADR-021.
- **Consecuencias:** (+) versiones verificables y `npm audit` sin avisos en producción (2026-12-13); (+) misma herramienta de pruebas en las dos partes; (−) la ratificación de FullCalendar (ADR-020) queda para la fase de agenda; (−) TypeScript se queda una versión atrás.
- **Condiciones para revisarla:** soporte de TypeScript 7 en `@nestjs/swagger`; un aviso de seguridad en cualquiera de las dependencias; la decisión del SSO (Q-007).
