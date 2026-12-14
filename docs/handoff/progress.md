# Registro de progreso

> Responsabilidad: continuidad entre sesiones. Se lee al empezar y se actualiza al terminar (skill `prepare-handoff`). Entradas en orden cronológico inverso. No reemplaza a [../product/project-status.md](../product/project-status.md), que es el estado por funcionalidad.

## Estado actual (2026-12-12)

- **Prototipo funcional publicado** con el diseño unificado en las versiones plataforma estable, demo, prototipo, paquete y GitHub Pages (`app/`). No hay producción institucional.
- **Prototipo integrado local** (`CRAI-App-Local/`, fuera del repositorio): Reserva + Calendario CRAI, cuentas, sesiones de uso de computadores (simuladas), reporte de fallos, Asesorías y Calendario de actividades. 198 comprobaciones automáticas pasan (2026-12-11). Ver [../architecture/integrated-prototype.md](../architecture/integrated-prototype.md).
- **Paquete de contexto de ingeniería** creado: este repositorio, con remoto en GitHub (`Kuroki25/CRAI-CALENDAR`, rama `develop`). Es la nueva fuente de verdad documental; `documentacion.html` del paquete queda como histórica (TD-010).
- **El proyecto está especificado completo:** 29 specs en [../../specs/README.md](../../specs/README.md) cubren F-01 a F-32, la deuda y la preparación para producción. **El stack sigue sin decidir (ADR-006 PENDING):** ninguna spec lo elige.
- **Próxima tarea recomendada:**
  1. Revisar las specs con el equipo CRAI y responder las preguntas de prioridad A, que ahora son **12**: Q-001, Q-002, Q-007, Q-011, Q-017, Q-019, Q-028, Q-030, Q-031, Q-032, Q-050 y Q-052. Cuatro de ellas son nuevas y de privacidad (Q-030, Q-031, Q-032, Q-052).
  2. Atender los defectos de TD-014, que producen informes que se contradicen o afirman lo que no pueden saber.
  3. Iniciar la suite de regresión (spec 022, paso 1 de [../engineering/migration-strategy.md](../engineering/migration-strategy.md#transición-incremental-propuesta)).
- **Bloqueos:**
  - Q-007 y Q-050 (TI: esquemas, SSO, correo)
  - Q-002 (planos)
  - Q-019 y Q-052 (datos personales de la versión publicada antes de migrar)
  - Q-020 y Q-057 (lista institucional de programas)
  - ADR-006 (stack), que bloquea las specs 020 y 023

## Versiones publicadas

Son artefactos privados del entorno de Claude, salvo la demo, compartida con la organización.

| Versión | Identificador del artefacto | Última versión | Versión anterior al diseño unificado |
|---|---|---|---|
| Plataforma estable | `6yThw1JHbXWktPi4c4AULZ` | v22 (2026-12-04, diseño unificado) | v21 |
| Demo | `3ghBUkib68vaVyfqgJwmjd` | v20 | v17 |
| Prototipo unificado | `XDq9udz4zEAgvWU8aMcZ8m` | v16 | — |
| Documento de contexto | `YG8rqFD5u6zUE1QX9281VB` | rev. 13 (2026-12-03) | Desactualizado: no incluye lo del 2026-12-04 |

Los snapshots de la última versión están en `references/original-prototype/version-publicada/`.

## Entradas

### 2026-12-13 · Calendarios CRAI: fase 1 de la aplicación real

- **Qué:** primera fase de la aplicación de producción en `plataforma/` (ADR-022, `PROPOSED`): backend NestJS compartido con esquemas `comun` y `calendarios`, y frontend React de Calendarios CRAI. Incluye ingreso con sesión en cookie `HttpOnly` (proveedor local hasta Q-007), permisos por aplicación y por propietario, auditoría inmutable con antes y después, catálogo de PDR-037 con personas ficticias «(demo)», búsqueda pública de funcionarios por área, servicio y tema, perfil público, eventos programados y «Mis servicios» (crear, editar con control de versión y borrar).
- **Verificación (local, 2026-12-13):** API 9 unitarias y 17 de integración contra PostgreSQL 17; frontend 7 de componentes; recorrido en Chrome 78 de 78 en escritorio, iPhone 13 y modo oscuro (`specs/030-calendarios-crai-plataforma/evidence/resultado-fase1-2026-12-13.txt`). `npm audit --omit=dev` sin avisos.
- **Correcciones que salieron del recorrido:** áreas táctiles de 41 px (la base de 15 px reduce el `rem`) llevadas a 44 px; textos de marca sin contraste en modo oscuro, con el nuevo token `titulo` (`#8A1428` en claro y `#FF836C` en oscuro, el `--heading` del Calendario); `GET /api/sesion` responde 204 sin sesión en lugar de 401.
- **Documentos:** ADR-022; `data-model.md` §4; `security.md` (controles con su estado); `testing-strategy.md` (comandos y resultados); spec 030 (encabezado, AC y tareas T-004, T-008 y T-017); `plataforma/README.md`.
- **Próxima tarea:** fase 2, la agenda: disponibilidad de cada funcionario, horario por omisión con sábados de 8:00 a 18:00, festivos automáticos, citas con plazo de cancelación configurable (2 h) y gestión por enlace firmado (030/T-015, T-016; FR-014…FR-017). Antes, validar FullCalendar (ADR-020).

### 2026-12-13 · Nombres y retención de datos

- **Nombres (PDR-043):** «Reservas CRAI» y «Calendarios CRAI»; se descarta «CRAI Conecta». Reemplaza el nombre de PDR-001. Q-081 resuelta.
- **Retención y anonimización (PDR-042, Q-052):** las decide la Dirección de Tecnología. El equipo construye la aplicación completa para aplicar el plazo que se fije, sin cambios de código (030/NFR-024, T-014).
- Ya no quedan preguntas de producto abiertas para Calendarios CRAI; lo pendiente está en manos de la Dirección de Tecnología (Q-007, Q-052, Q-076, Q-077) o del equipo (versiones, 030/T-004).

### 2026-12-13 · Decisiones de Calendarios CRAI (cuestionario respondido)

- **Qué:** se registraron las respuestas del responsable del producto al [cuestionario](cuestionario-calendarios-crai.md) (CONV-2026-12-13) y se hicieron las demostraciones sobre el prototipo local.
- **Decisiones:** PDR-037 (áreas y catálogo; reemplaza las áreas de PDR-030), PDR-038 (atención), PDR-039 (capacidades), PDR-040 (integraciones y notificaciones), PDR-041 (plataforma y operación), PDR-042 (borrado y conservación). ADR-019 y ADR-020 pasan a `APPROVED`; nuevo ADR-021 (plataforma compartida: identidad común, backend NestJS modular y PostgreSQL por esquemas). ADR-006 queda resuelto en backend y datos; falta el frontend de Reservas CRAI.
- **Preguntas resueltas:** Q-062, Q-067, Q-070…Q-072, Q-074, Q-075, Q-078…Q-080, Q-082…Q-087, Q-089, Q-090. Q-088 queda para más adelante; Q-076 y Q-077, delegadas a la Dirección de Tecnología. Siguen abiertas Q-052 (plazo de anonimización) y Q-081 (nombre).
- **Spec 030:** `APPROVED`; FR-015…FR-025, NFR-025, AC-025…AC-035, TC-024…TC-034, T-016…T-021. Plan desbloqueado; antes de implementar faltan las versiones (T-004).
- **Corrección:** TD-025 y SEC-17 eran falsos. La agenda pública no muestra borradores: la capa `fusion/` los filtra (`fusion-calendario.js:875-883`). Comprobado en ejecución con Playwright y Chrome sobre el prototipo local, 2026-12-13 (`specs/030-calendarios-crai-plataforma/evidence/`). BR-085 ya lo registraba.
- **Comprobado en el código:** «Mis asesorías» de Reserva solo lista las citas; `#asistente` del Calendario es el asistente de configuración del perfil, no el asistente con IA.
- **Pendiente:** el prototipo local no se modificó y difiere de varias decisiones ([inventario §7](alcance-calendario-crai.md#7-puntos-para-trabajar)).

### 2026-12-12 · Comportamiento del prototipo leído en el código

- **Qué:** se leyó `CRAI-App-Local/` (portada, `calendario/index.html`, `fusion/`, documentación del prototipo) para extraer comportamiento y puntos de trabajo, sin modificarlo. Los hallazgos críticos se comprobaron línea por línea.
- **Nuevo:** §6–§8 de [alcance-calendario-crai.md](alcance-calendario-crai.md) (comportamiento observado, puntos para trabajar, demostraciones a solicitar); TD-023…TD-031; SEC-16…SEC-18; BR-089, BR-090; Q-085…Q-090.
- **Precisadas:** BR-085 (defecto observado), Q-070, Q-071, Q-072, Q-082, Q-083, Q-084; spec 030 (decisiones pendientes).
- **Hallazgos principales:** la agenda pública del Calendario incluye borradores (contradice BR-085); `agendable:false` no se impone; en local todas las cuentas comparten identidad, así que el prototipo no demuestra permisos por funcionario; ninguna aplicación vuelve a la portada; la persona no puede gestionar su cita después de confirmarla; borrado físico de servicios, eventos, contactos y perfiles frente al historial permanente; asistente de IA con datos de contactos.
- **Verificación:** lectura de código; ninguna ejecución. Los puntos que requieren ejecución quedan como demostraciones a solicitar.

### 2026-12-12 · Aclaraciones del responsable del producto sobre Calendarios CRAI

- **Qué:** se incorporaron las aclaraciones CONV-2026-12-12b sin código.
- **Decisiones nuevas:**
  - PDR-034: dos aplicaciones con acceso común; precisa PDR-002.
  - PDR-035: finalidad de Calendarios CRAI.
  - PDR-036: el prototipo es la referencia del modelo.
- **Spec 030:**
  - FR-011 a FR-014: agendar atención, eventos programados, funcionarios sin límite, horarios configurables.
  - NFR-021 a NFR-024: acceso 24 h, más de 5.000 usuarios diarios, volumen de referencia, historial conservado.
  - NFR-010 precisado: respaldos y recuperación verificable sin pérdida cero.
  - AC-020 a AC-024, TC-019 a TC-023 y T-013 a T-015, todos planificados.
- **Preguntas:**
  - Q-073 resuelta en lo funcional.
  - Q-074, Q-075 y Q-077 abiertas en parte.
  - Q-078 y Q-079 en revisión con el inventario `alcance-calendario-crai.md`.
  - Nuevas: Q-082 (relaciones técnicas), Q-083 (áreas frente a PDR-030) y Q-084 (catálogo frente al prototipo).
  - Precisadas Q-052 (historial permanente frente a retención de datos personales) y Q-067.
- **Contradicciones señaladas:**
  - Las tres áreas nombradas frente a las dos de PDR-030 (Q-083).
  - El historial permanente frente a la política de retención pendiente (Q-052).
  - Los nombres del catálogo frente al prototipo (Q-084).
- **Verificación:** documental; ninguna prueba ejecutada.

### 2026-12-12 · Requisitos de calidad y arquitectura propuesta para Calendarios CRAI

- **Qué:** se incorporó el contexto confirmado por el equipo (CONV-2026-12-12): miles de usuarios, consulta y administración de actividades, crecimiento, alta demanda, usabilidad en computador y celular, accesibilidad, integridad, control de acceso y mantenibilidad por SDD. Sin código.
- **Nuevo:** spec **030** (`PROPOSED`; `plan.md` bloqueado por Q-073, Q-078 y Q-080); **ADR-019** (arquitectura) y **ADR-020** (tecnologías), ambos `PROPOSED` y sin versiones fijadas; F-33; Q-073…Q-081; fuente CONV-2026-12-12.
- **Actualizado:** alcance, estrategia de pruebas (rendimiento y carga **planificados**), seguridad (controles previstos en el servidor), migración, definición de terminado (funcionalidad, permisos, usabilidad y calidad), ADR-006 (puntero a la propuesta), `CLAUDE.md`, regla `architecture.md`, índice de specs.
- **Conflictos registrados** (ADR-019 C-1…C-8): ADR-006 sigue `PENDING`; PDR-002 frente a una aplicación independiente; RLS con `auth.uid()` frente a la API NestJS y TypeORM; `claude.use()` frente a REST; reimplementación de la interfaz; dos sistemas visuales frente a Tailwind; versión de Node del worker; capacidades del prototipo sin requisito para producción.
- **Verificación:** documental; ninguna prueba ejecutada.

### 2026-12-12 · Actualización del contexto de ingeniería con el prototipo integrado

- **Qué:** el repositorio describía solo Reserva. Se documentó el prototipo integrado `CRAI-App-Local/` (Reserva + Calendario CRAI + `fusion/`) **sin migrar su código** (instrucción del equipo).
- **Nuevo:** [../architecture/integrated-prototype.md](../architecture/integrated-prototype.md); spec **029** (Calendario CRAI as-is, 5 archivos); `plan`, `tasks`, `acceptance-criteria` y `test-cases` de **026** y **028**, que solo tenían `spec.md`.
- **Actualizado:** estado (F-23 parcial; F-26…F-32), alcance, reglas (BR-073…BR-088), decisiones (PDR-028…PDR-033; ADR-014…ADR-018), preguntas (Q-069…Q-072), deuda (TD-018…TD-022) y riesgos (R-08, R-09), sistema de diseño (tokens del Calendario y componentes `fus-*`), identidad de marca (dos sistemas visuales, fotos de personas), modelo de datos y de dominio, recorridos, componentes, vocabulario, pruebas (10 suites, 198 comprobaciones), migración, fuentes (S13, S14, CONV-2026-12-11, CODE-LOCAL), `CLAUDE.md`, `README.md` y reglas `architecture.md` y `ui-ux.md`.
- **Hallazgos registrados:** dos sistemas visuales distintos (Q-069); plazo de cancelación de asesorías que no se aplica (BR-087, Q-070); funcionario con acceso a `#admin` frente a lo que dice el `LEEME` (Q-071); días hábiles sin festivos (Q-072); `reserva/index.html` local con título «(Copy)» y `doctype` duplicado (TD-020).
- **Repositorio remoto:** `develop` de `Kuroki25/CRAI-CALENDAR`. Las dos capturas con fotos del personal quedan fuera (`.gitignore`, Q-062).
- **Verificación:** documental; enlaces internos revisados. No se ejecutó código nuevo.
- **Segunda ronda (mismo día):** contexto de producto (versiones y módulos del prototipo integrado), contexto de negocio (actor «profesional del CRAI», tres roles de cuenta), seguridad y migración (autenticación por cuentas de demostración), lecturas del prototipo integrado en los subagentes `frontend-ux`, `software-architect`, `qa-verifier` y `security-reviewer`, y ruta local quitada de la spec 027.
- **Historial de git:** se reescribió para quitar las líneas de coautoría y `develop` remoto se reemplazó con `--force-with-lease`. Los commits y documentos no atribuyen autoría a herramientas de IA (`CLAUDE.md`).

### 2026-12-11 · Calendario de actividades, dos áreas y fotos en administración

**Spec:** `specs/028-calendario-actividades/` · **Estado:** implementada y verificada en local, **sin aprobar**

- **Asesorías:** la sección «Servicios que atiende el área» se reemplazó por el «Calendario de actividades» (`fusion/actividades-reserva.js`). Muestra capacitaciones publicadas y eventos públicos del Calendario. Hoy está vacío porque no hay actividades programadas; no se inventaron.
- **Áreas:** quedan dos, «Servicios para el aprendizaje» y «Servicio de investigación» (siembra v6). Las anteriores pasan a inactivas, sin borrarse. Q-068 queda abierta.
- **Fotos** en «Mi calendario» (integrantes) y en «Áreas y profesionales».
- **Corregido:** la agenda pública del Calendario mostraba capacitaciones en borrador.
- **Verificación:** 198/198 en 10 suites, 41 de ellas nuevas. SEC-15 registrada.

### 2026-12-10 (3) · Directorio del CRAI: 14 personas con fotografía

- **Fuente:** «Equipo CRAI fotos y perfiles.zip», entregado por el CRAI el 2026-12-10 (`equipo_crai.csv`, `perfiles_calendario_crai.csv`, «fotos recortadas» 320 × 320). El zip **no** se copió a ningún repositorio.
- **Cambios en `CRAI-App-Local`:** `fusion/datos-crai.js` pasa a 14 personas con nombre, cargo y temas del directorio, y `versionSemilla: 5`; 14 fotos en `calendario/fotos/` (sin metadatos); retirada la foto anterior de Jhon, que no era la del directorio. `fusion-calendario.js` lee la versión de la siembra de los datos y deja vacía la descripción del perfil (el cargo salía dos veces). `puente.js` superpone, solo en lectura, los campos de la siembra cuando lo guardado es de una versión anterior: sin eso Reserva mostraba nombres viejos y una foto retirada.
- **Identificadores sin cambio** (`eq-alex`, `eq-irlendi`, perfil `irlendi`…): están en enlaces publicados y reservas.
- **Datos personales:** correos y teléfonos del directorio no se copiaron. Supuesto reversible: Leidy Yuliana Galeano y Marlyn Adriana Perdomo van al área «Desarrollo de colecciones» porque su cargo la nombra tal cual.
- **Preguntas:** Q-061 resuelta; Q-062 y Q-065 resueltas en parte (constancia de autorización de imagen; «Lasso» o «Lazo Navarrete»; área de tres personas).
- **Verificación (prototipo local, 127.0.0.1:8777):** suite `a` 24/24, con 7 pruebas nuevas (J-1…J-4: 14 nombres, 14 fotos de 320 px, sin correos ni teléfonos en la fuente, foto retirada da 404; A-P1…A-P3: siembra v4 guardada → Reserva ve el directorio nuevo, respeta ediciones y no escribe). Evidencia: `specs/027-cuentas-sesiones-equipos/evidence/probar_a.js` y `resultados.txt`.

### 2026-12-10 (2) · Correcciones de 027 y autorización de nombres

**Spec:** `specs/027-cuentas-sesiones-equipos/` · **Estado:** implementada y verificada en local, **sin aprobar**

El equipo pidió corregir los defectos que quedaron listados («todo debe quedar bien») e
informó que sus integrantes **autorizan publicar sus nombres**; las fotografías llegarán
después. Q-062 queda resuelta en parte.

**Corregido** (detalle y causas en `027/spec.md`):

- adjuntos hasta 5 MB, como anuncia el formulario (antes, tope de 3 MB), y su apertura
  (antes, 404): `fusion/adjuntos-local.js`, en IndexedDB;
- la pantalla del equipo carga el inventario sola;
- un computador en uso queda ocupado para Reserva (antes se podía reservar encima);
- la sesión sobre la reserva propia registra llegada y salida (antes, quien usaba su equipo
  quedaba como inasistente);
- una reserva pendiente ya no da el turno;
- el personal que abría `#caso-…` veía «pide que te asignen un rol»;
- el personal puede finalizar una sesión desde el monitoreo.

**Retirado de la lista de defectos:** «`esEquipo` y `xEquipos` no coinciden». No era un
defecto: `esEquipo` distingue préstamos (entrega y devolución) de puestos fijos.

**Completado del proceso:** `plan.md`, `tasks.md`, `acceptance-criteria.md` (33 AC) y
`test-cases.md` de 027; SEC-11 a SEC-14 en `docs/engineering/security.md`, con su
validación en servidor. Con esto desaparece la desviación anotada en la entrada anterior.

**Verificación:** 150 pruebas en 9 suites, todas pasan (`probar_g.js` nueva, 18 de 18);
salida en `specs/027-cuentas-sesiones-equipos/evidence/resultados.txt`.

**Pendiente:** fotografías (Q-061, Q-062), reglas de sesión (Q-066), nombres completos
(Q-065), grafía de BREAK cultural (Q-067), cámara con etiqueta física (`027/T-022`).

### 2026-12-10 · Cuentas, sesiones de uso de equipos y reporte de fallos

**Spec:** `specs/027-cuentas-sesiones-equipos/` · **Estado:** implementada y verificada en local, **sin aprobar**

Completa el encargo A–L sobre la aplicación local de 026, sin editar las aplicaciones
originales (ADR-005): siete archivos nuevos en `CRAI-App-Local/fusion/` y la pantalla
`CRAI-App-Local/equipo/`.

- **Identidad:** cuatro cuentas de demostración rotuladas (usuario, funcionario,
  administrador), contraseñas con PBKDF2, vencimiento a los 120 min, regreso al destino.
  Valentina deja de ser la identidad fija y el selector de vista ya no da permisos. Sin SSO.
- **Sesiones de uso:** servicio **simulado** con hora de fin autoritativa, renovación atómica
  y concurrencia entre pestañas; simulador de la pantalla del equipo que dice que **no
  bloquea** el computador; monitoreo para el personal donde «sin conexión» nunca es «libre».
- **Reporte de fallo:** reutiliza el formulario de solicitudes con precarga desde el equipo,
  anonimato, tipo real del adjunto, contradicción equipo/código, cámara a demanda, sin
  duplicados. No retira el equipo.
- **Datos:** una sola fuente (`fusion/datos-crai.js`) con identificadores estables y
  migración no destructiva; directorio con indicadores calculados e invitaciones de un solo
  uso; «BREAK cultural».
- **Contrato** del agente y el servicio para producción: `CRAI-App-Local/CONTRATO-AGENTE.md`.

**Verificación:** 132 pruebas en 8 suites, todas pasan; salida y capturas en
`specs/027-cuentas-sesiones-equipos/evidence/`.

**Preguntas nuevas:** Q-065 (nombres), **Q-066** (reglas de sesión, prioridad A), Q-067
(grafía de BREAK cultural).

**Desviación del proceso:** como en 026, la spec solo tiene `spec.md` y evidencia; faltan
`plan.md`, `tasks.md`, `acceptance-criteria.md` y `test-cases.md`. Tampoco se actualizó
`docs/engineering/security.md` con la validación en servidor de cada regla nueva: el
contrato la describe, pero falta llevarla allí.


### 2026-12-09 · Fusión de Reserva de espacios y Calendario CRAI

**Spec:** `specs/026-fusion-calendario/` · **Estado:** implementada y verificada en local, **sin aprobar**

#### Qué llegó

El equipo entregó los dos proyectos en ZIP. Esto **resuelve Q-059**: el ZIP de Reserva trae
los **26 módulos JS** que faltaban, y es una versión más reciente que la del repositorio
(difieren `base.js`, `modulos.js`, `unificado.js`, `fin-reserva.js`, `datos-catalogo.js` y
`css/unificado.css`). El segundo ZIP es el Calendario CRAI: un `index.html` autocontenido de
901 KB más cuatro fotografías.

#### Qué se hizo

Una aplicación local en `CRAI-App-Local/`, en el escritorio, que corre las dos y las enlaza.
**Ninguna de las dos se modificó**: la fusión son cuatro archivos nuevos que envuelven
funciones (ADR-005).

- **Asesorías** en Reserva: el equipo con su fotografía y sus servicios; un clic lleva a
  elegir fecha en el Calendario. Dos pasos para quien pide: con quién, y cuándo.
- **Confirmación por correo a quien solicita**, con servicio, quién atiende, fecha y
  duración. No se envía —un navegador no puede—, pero se redacta entera, queda en
  **Constancia de correos** dentro de Administración, y se abre lista para enviar en el
  programa de correo. Nunca se afirma que salió (ADR-008).
- **Navegación entre los dos paneles**, en ambos sentidos. Los paneles existentes no se
  tocaron: se añadió una entrada y un enlace.
- Las 4 personas y los 5 servicios que el equipo indicó, como datos editables en
  `fusion/equipo.js`.

#### Verificación

**19 de 19 comprobaciones pasan** · Playwright, Chromium, local, 2026-12-09 ·
`specs/026-fusion-calendario/evidence/`

No demuestra que un correo llegue (no se envía ninguno), ni el comportamiento con dos
personas a la vez (cada navegador tiene sus propios datos).

#### Defectos encontrados en el camino

- `reserva/index.html` traía un **`</body></html>` suelto** después de que el documento ya
  cerraba. Corregido en la copia local.
- `base.js:105` registra el oyente de `hashchange` con la **referencia original** de `route`.
  Reasignar la global no basta para extender el enrutado: hay que intercambiar el oyente.
  Queda anotado porque afecta a cualquier módulo futuro que añada una ruta.
- El menú del Calendario se pinta antes de que `ES_ADMIN` sea verdadero, y su render no emite
  entradas añadidas a `NAV` aunque `navVisible()` sí las devuelva. La entrada nueva se inserta
  en el DOM y un observador la repone si el menú se repinta.

#### Lo que falta decidir

**Q-061** de quién son dos de las fotografías · **Q-062** autorización de datos e imagen,
que **bloquea publicar** · **Q-063** qué servidor despachará los correos · **Q-064** si esta
copia reemplaza a `app/` en el repositorio.

GitHub queda aplazado por decisión del equipo.


### 2026-12-07 (auditoría) · Qué funciona de verdad en el sitio publicado

Ante la petición de «todo lo importante para que todo funcione correctamente y de forma
completa», se auditó la aplicación **recorriéndola**, no leyendo el código: 39
comprobaciones contra https://kuroki25.github.io/CRAI-Calendar-Test/.

**31 funcionan · 0 fallan · 8 ausentes.**

**El recorrido crítico funciona completo:** buscar → desplegar un tipo → seleccionar un
recurso → aceptar las recomendaciones → llenar el formulario → **confirmar**. La reserva se
crea, **sobrevive a recargar la página** y aparece en «Mis reservas» con su QR. Las 5 rutas
del usuario y los **20 paneles del personal** renderizan sin un solo error.

**Apareció un fallo que leyendo el código no se veía: TD-017.** El panel «Configuración»
pedía `../recursos/imagenes/logo-uao-crai-color.png`, una ruta que **sale de la carpeta
publicada**, así que bajo `/CRAI-Calendar-Test/` se iba a la raíz del dominio y daba 404:
el logotipo institucional salía roto. `app/img/logo.png` es byte a byte ese mismo archivo,
así que `025/FR-007` lo repunta en ejecución, sin tocar el original ni sustituir ninguna
imagen. Corregido, publicado y comprobado en vivo: 0 peticiones fallidas.

**El guardarraíl tenía el hueco que lo dejó pasar:** miraba rutas absolutas pero no las que
llevan `..`. Ahora mira las dos y, como los originales no se pueden editar, exige que
exista el repunte que las neutraliza. Probado en los dos sentidos: con él pasa 6/6; sin él,
bloquea la publicación.

**Las 8 ausencias no son fallos: son funciones que no están en el código.** Reservas
múltiples, repetir en otras fechas, recurrencias del personal, reservar a nombre de otro,
calendario de semana y mes, renovación, idiomas y tema oscuro. Se comprobaron por
comportamiento, no por lista de archivos. Sí existen y funcionan bloqueos y mantenimiento,
el calendario diario, las políticas, el catálogo, usuarios y roles, auditoría, los 12
informes, los planes de acción, las encuestas y los casos.

Esas 8 son **Q-059**: el ZIP del equipo las trae. Escribirlas desde cero crearía la
aplicación paralela que `CLAUDE.md` prohíbe, y el propio encargo lo descarta.

---


### 2026-12-07 (publicación) · El prototipo ya tiene URL

**https://kuroki25.github.io/CRAI-Calendar-Test/**

Publicado por instrucción del equipo en `Kuroki25/CRAI-Calendar-Test`, repositorio
**público** y hasta entonces vacío.

**Qué se subió, y qué no.** Preguntado antes de publicar, el equipo eligió subir **solo
la aplicación**: `app/`, el flujo de Actions, `.gitattributes` y un README propio. 41
archivos, 2 MB. **No se subieron** `references/` (45 MB con los originales del CRAI, entre
ellos los dos archivos donde está escrito el nombre real de SEC-09), ni `docs/` (que
incluye `security.md` con SEC-01 a SEC-10), ni `specs/`. Comprobado contra la URL:
`/docs/`, `/specs/` y `/references/` responden **404**.

Por eso el repositorio publicado tiene **historial propio**, sin los seis commits de este
repositorio: subir el historial completo habría expuesto lo mismo que se quería dejar
fuera. Este repositorio sigue **sin remoto**.

**El guardarraíl corrió dentro del despliegue.** `app/verificar-publicacion.sh` es un paso
del flujo y pasó sus 6 controles antes de empaquetar. En la carpeta publicada solo hay dos
correos: `crai@uao.edu.co` y una dirección ficticia del dominio `demo.uao.edu.co`.

**Verificado en vivo, no en local:** 25 de 25 de la spec 024 y 7 de 7 de la 025, contra la
URL pública, en escritorio y celular. Con eso `024/TC-028` y `024/TC-030`, que estaban
«pendientes: requiere la URL», quedan `VERIFIED (GitHub Pages)`. Evidencia en
`specs/024-static-hosting/evidence/publicado/`.

**Queda pendiente `024/TC-029`:** subir un adjunto y pulsar su enlace en el sitio
publicado, que es lo único que prueba de verdad la corrección de TD-016.

**Q-060 queda resuelta.** Sigue abierta la aprobación formal del CRAI para que el
prototipo sea público (ADR-013), que es una decisión distinta de la técnica.

---


### 2026-12-07 (noche) · Corrección de cuatro defectos confirmados

**Qué se pidió.** Completar las funcionalidades del proyecto de principio a fin sobre «el
ZIP adjunto», implementando y verificando, no recomendando.

**El ZIP no venía adjunto.** Y el repositorio tiene **9 de los 26 módulos** que describe
el documento del equipo: faltan los 17 de Q-059. Las secciones 6, 7, 8 y buena parte de
10 y 12 del encargo (reservas múltiples, calendario y recurrencias del personal, bloqueos
y mantenimiento, informes avanzados, idiomas, tema oscuro) apuntan a código que aquí no
existe, y el propio encargo prohíbe inventar módulos nuevos. No se escribieron.

**Qué sí se hizo.** Spec [025](../../specs/025-defect-corrections/spec.md) y un archivo
nuevo, [`app/js/correcciones.js`](../../app/js/correcciones.js), que corrige por envoltura
cuatro defectos ya registrados. Ninguno rompía una pantalla: los cuatro hacían que la
plataforma **afirmara cosas que no son ciertas**.

- **Q-017** · `xComentarios()` declaraba el periodo y nunca lo usaba. Medido: 248
  comentarios en todo el histórico, 7 al limitar a un día, 0 fuera. Antes salían los 248
  mientras los indicadores de la misma pantalla sí respetaban el periodo.
- **Q-011** · El panel de alertas mostraba «0 caso(s) vencido(s)» porque los tres niveles
  traen `"horas": null`. Literalmente cierto y se leía al revés. Ahora dice que no puede
  determinar vencimientos porque no hay tiempos configurados.
- **SEC-10** (nuevo) · El pie de todos los PDF afirma «Datos agregados, sin información
  personal». De los **12 informes, 3** llevan la columna `Radicado`: el 7, el 8 y el 11.
  No hay nombres ni correos, pero el radicado lleva al caso y a quien lo puso. Además la
  casilla «Incluir datos personales» solo la lee `bResumen`: los PDF no la consultan.
- **Q-028** · Las solicitudes pendientes con fecha pasada retienen la franja. Ahora se
  señalan con su total. **No se caducan solas a propósito:** eso cancelaría solicitudes de
  personas y es justo lo que Q-028 debe decidir.

**Nada se corrigió editando la base.** Todo por envoltura (ADR-005): los 30 archivos
originales siguen byte a byte iguales y `index.html` solo suma dos `<script>`. El efecto
secundario es que, cuando llegue el ZIP de 26 módulos, estas correcciones siguen
aplicando, porque dependen de nombres de funciones y no de líneas.

**Verificado:** 7 de 7 con Playwright, escritorio y celular, 0 errores de página.
Evidencia en `specs/025-defect-corrections/evidence/`.

**Tres cosas que comprobé antes de darlas por buenas, y una que estaba mal.**
TD-015 era cierto: `bResumen` sí interpola `salasGrupales()`, aunque mi primer `grep` lo
había truncado. `crearReserva` **ya** protegía contra doble clic (`S.busy` + botón
deshabilitado), así que no había nada que corregir ahí. Y mi aviso de SEC-10 decía
«contiene datos personales» cuando la única columna es `Radicado`: lo reescribí, porque
exagerar un hallazgo de privacidad también es afirmar algo falso.

**Corrección a la spec 024:** decía «los 31 archivos son idénticos». Son 30; `index.html`
difiere en dos líneas. AC-001, TC-001 y FR-001 quedaron ajustados.

**Lo que sigue abierto:** el pie del PDF (`025/T-011`, exige editar `modulos.js` y
aprobación), `previoMD()` (TD-013, `perfil-encuesta.js` es IIFE y no se puede envolver),
Q-011, Q-028 y Q-059.

---


### 2026-12-07 (tarde) · Prototipo desplegable como sitio estático

**Qué se pidió.** Un prototipo completamente funcional, con los archivos suficientes para
operar, publicable en GitHub Pages con una URL para pruebas en vivo, respetando la
identidad visual.

**Qué se hizo.** La carpeta [`../../app/`](../../app/README.md): copia de trabajo de
`references/original-prototype/prototipo-unificado/`, verificada con `cmp` como **idéntica
en sus 31 archivos** de interfaz. Se eligió esa variante y no `plataforma/` porque incluye
`demoGenerar`, sin el cual no hay reservas ni ocupación que mostrar. Spec
[024](../../specs/024-static-hosting/spec.md), ADR-013.

**Código nuevo: un archivo.** `app/js/pages-adaptacion.js`, cargado al final y por
envoltura (ADR-005). Resuelve dos cosas ya registradas: los adjuntos `/_blob/`, que fuera
del entorno de artefactos no abren (TD-016), y el rótulo de la barra local, que decía
«Datos de ejemplo» también con el catálogo real (Q-058). No se tocó ni una regla de CSS ni
una plantilla.

**Verificado de verdad, no afirmado.** 25 de 25 comprobaciones con Playwright sobre el
sitio servido por HTTP, en escritorio 1366 × 900 y celular 390 × 844. Evidencia y capturas
en `specs/024-static-hosting/evidence/`. Entre otras cosas: la demo genera 761 documentos
(37 reservas, 347 franjas, 14 casos); la búsqueda lleva a 8 tipos de espacio y al
desplegar aparecen los recursos numerados con su estado en texto y `aria-pressed`; sin
desplazamiento horizontal en ninguno de los dos anchos; los tokens siguen en `#7B1C34` y
`#D50032`; y **la aplicación carga con las cinco peticiones externas bloqueadas**.

**Tres selectores que supuse mal y corregí.** `#banner` no es el hero sino la franja de
avisos, y estaba vacía con razón; las tarjetas de resultado son `article.u-type`, mientras
`.u-tile` son los botones numerados que solo aparecen al desplegar; y mi patrón de ruta no
bloqueaba el CDN, así que la primera prueba «sin CDN» no probaba nada. Quedan anotados
porque el patrón importa: estaba adivinando el marcado en vez de leerlo.

**Guardarraíl antes de publicar.** `app/verificar-publicacion.sh` corre dentro del flujo y
**bloquea la publicación** si falla alguno de sus 6 controles: manifiesto de archivos,
correos autorizados, ausencia de datos de personas en la semilla, credenciales, archivos
de identidad y rutas absolutas. Existe porque GitHub Pages es público y SEC-06 y SEC-09
siguen abiertos. Ninguno de los dos afecta a `app/`, que se revisó limpia: solo
`crai@uao.edu.co` y datos ficticios con prefijo `demo-`. El control ya demostró que
funciona: detuvo la publicación por un archivo temporal sin declarar.

**No se publicó nada.** No hay remoto configurado y crear un repositorio público es
decisión del equipo: Q-060. Los pasos están en `app/README.md`.

**Preguntas nuevas:** Q-058 (texto del rótulo), Q-059 (el ZIP del 2026-12-07 trae **26
módulos** y el repositorio tiene **9**: faltan 17, y eso es prioridad A porque cambia la
línea base del prototipo y el alcance de las specs 002-016) y Q-060 (público o privado).

---

### 2026-12-07 · Verificación del paquete y especificación completa en SDD

**Qué se pidió.** Verificar la información ya registrada y especificar el proyecto completo con SDD, dejando todo en un repositorio local. Ante la ambigüedad de «proyecto completo» se preguntó al equipo: la respuesta fue **el juego completo de specs, sin elegir stack**. ADR-006 sigue `PENDING` y ninguna spec lo toca.

**Repositorio.** Git local, sin remoto. Tres commits: línea base, protección de finales de línea y el conjunto de specs. Antes de la línea base se configuró `.gitattributes` con `* -text` y `core.autocrlf false`, porque la conversión de CRLF habría **modificado los archivos originales de `references/`**, que son de solo lectura.

**Verificación de lo ya registrado: sin contradicciones en las cifras.** Coinciden con el código y los datos los 9 tipos de espacio, los 63 recursos activos de 64, los 3 pisos, `BASE=15`, el *lease* de 1200 ms, el horario de 7:00 a 21:00 de lunes a sábado, los 30 minutos de cancelación, los 15 de tolerancia, los 8 códigos de barras faltantes de Q-005, los catálogos de perfil (98 / 29 / 6 frente a 75 en `programas`, que confirma TD-001) y el orden de carga de los scripts. **552 enlaces relativos: ninguno roto. Ningún identificador huérfano** entre `F`, `BR`, `PDR`, `ADR`, `Q`, `TD`, `SEC` y `R`.

**Specs nuevas: 002 a 023**, con índice y mapa `F-xx` → spec en [../../specs/README.md](../../specs/README.md). En total 492 `FR`, 185 `NFR`, 537 `AC`, 511 `TC` y 500 `T`. Solo **117 `AC` quedaron `VERIFIED`**: los que respalda un script concreto. El resto dice «No verificado» aunque funcione, porque la evidencia de las pruebas del 2026-12-03 no se conservó.

**Lo que la verificación encontró.** Redactar las specs leyendo el código destapó defectos que la documentación no registraba:

- **Informes que afirman lo que no pueden saber.** `xComentarios()` declara el periodo y nunca lo lee, así que el análisis de comentarios ignora los filtros: en `informe-pdf-pagina1.png` el mismo informe dice «0 encuestas completas» y, cuatro párrafos después, «Se analizaron 252 comentarios» (Q-017, ahora prioridad A). Y como los tres niveles de escalamiento tienen `horas: null`, la columna «Vencidos» vale **siempre 0** (Q-011, ahora prioridad A).
- **Cuatro asuntos de privacidad nuevos**, hoy prioridad A: administración puede ver qué encuestas respondió cada persona en encuestas rotuladas «confidenciales» (Q-030); los informes no tienen umbral mínimo por grupo y publican filas con `n=1`, lo que permite reidentificar (Q-031); los informes 7, 8 y 9 exportan radicados y nombres mientras el pie afirma «Datos agregados, sin información personal» (Q-032); y falta política de retención (Q-052). Se agregó **SEC-09** por un nombre propio real escrito a mano en dos archivos de `references/`, que **no se corrigió** porque esa carpeta es de solo lectura: la decisión es del equipo.
- **Una franja que se queda atascada:** una solicitud pendiente retiene su franja indefinidamente, incluso en fechas pasadas, porque `procesarInasistencias` solo recorre las confirmadas (Q-028, prioridad A).
- **Notificaciones prometidas y no producidas:** BR-055 y S01 §16 anuncian los correos de solicitud recibida, aprobada y rechazada, pero `aprobar` y `rechazar` no encolan nada (Q-029).
- **Seguridad del SQL preparado:** se agregaron **SEC-07** (RLS activado en 5 tablas de 32; quedan sin RLS `tokens_seguimiento`, `cola_correos`, `evaluaciones_reserva`, `auditoria` y otras) y **SEC-08** (la función de creación de reserva solo existe como comentario, y con políticas únicamente `FOR SELECT` el esquema no podría crear una reserva).
- **Deuda nueva:** TD-013 (las funciones de reglas son privadas de su IIFE, así que los casos «unitaria» de `001/TC-011`, `001/TC-012` y `012/TC-008` **no son ejecutables**), TD-014 (cinco defectos confirmados), TD-015 (`bResumen` llama a `salasGrupales` sin guarda, invirtiendo ADR-005) y TD-016 (menores).

**Reglas y preguntas.** Se registraron **22 `BR` nuevas** (BR-022 a BR-029, BR-039, BR-042 a BR-048, BR-061 a BR-072) para reglas que **ya operan en el prototipo** y no estaban documentadas, entre ellas la entrega y devolución de equipos; todas quedan `IMPLEMENTED, sin aprobación`. Y **30 preguntas nuevas**, Q-028 a Q-057.

**Correcciones a la documentación** (regla de `documentation.md`):

- `data-model.md` y `security.md` decían que el enum `rol_app` no incluye `responsable` ni `analista`: **sí los incluye**, porque `crai_experiencia_schema.sql:7-8` los agrega con `ALTER TYPE`. Solo faltarían ejecutando el esquema base aislado. Lo detectaron tres specs por separado.
- `data-model.md`: el tipo de caso del SQL y del código **no** coincide; `mantenimiento` existe en el código y no en el `CHECK` (Q-035).
- `testing-strategy.md`: t9, t10 y t11 usan selectores de un módulo retirado y **no acreditan F-15**; solo t9 interactúa con ellos y por eso falla. t12 se escribió contra la primera versión de la evaluación.
- `open-questions.md`: Q-004 reformulada (el campo `programas.facultad` existe y `xFac` lo lee, pero **los 75 documentos están vacíos**: no falta el campo, faltan los datos) y Q-008 también (**la implementación cumple S09 §2**; el problema de validez está en el instrumento de origen, no en el código, y cambiarlo rompería la comparabilidad).
- `project-status.md`: F-08 ya no dice «Pendiente: —».

**Un error propio, corregido por la verificación.** En el encargo de la spec 019 se afirmó que `r-tv-01` y `r-con-01` eran equipos prestables del catálogo. Es falso: son «Zona Audiovisual 1» (ZA-01) y «Zona Gamer/Videojuegos» (ZG-01), ids heredados reasignados a zonas. El único recurso de los grupos de equipos es `r-por-01`, inactivo y de demo. Los ids de recurso no indican su tipo: hay que leer `categoriaId`.

**Qué no se hizo.** No se eligió stack, no se tocó `references/`, no se ejecutó ningún esquema SQL, no se conectó ninguna integración y no se marcó nada como verificado sin script. No hay remoto configurado.

### 2026-12-04 · Preparación del contexto de ingeniería (S12)

- **Hecho:**
  - inventario de fuentes;
  - extracción de tokens, reglas, roles, modelo de datos y estado desde el código;
  - documentación en `docs/`, especificaciones en `specs/`, instrucciones en `CLAUDE.md` y `.claude/`;
  - referencias organizadas en `references/`.
- **Hallazgos nuevos registrados:**
  - TD-001 (catálogos duplicados);
  - BR-034 (inasistencias manuales);
  - BR-057 (clasificación por palabras clave);
  - SEC-01…SEC-06;
  - inconsistencias de color entre el documento de contexto y el CSS.
- **Sin cambios** en el código ni en las versiones publicadas.

### 2026-12-04 · Cambios funcionales del día

Horas en UTC. Evidencia en `references/verification-evidence/`.

| Hora | Pedido de la usuaria | Resultado | Evidencia |
|---|---|---|---|
| mañana | Listas de «Servicio relacionado» (formación, sin COE, Espacios y tecnología, Break Cultural) | PDR-010, en todas las versiones | t5–t7 |
| mañana | Recomendaciones obligatorias antes de reservar | PDR-011, en todas las versiones | t1–t4, t8–t11 |
| mañana | Aviso de 10 min y evaluación | PDR-012 | t12 |
| mañana | Perfiles dinámicos y encuesta general en 10 secciones | PDR-013, PDR-014 | t14–t16 |
| mañana | Encuesta de experiencia del servicio de reserva (9 preguntas) y panel | PDR-015 | t17 |
| ~14:12 | Botón «Siguiente» verde con texto blanco | PDR-016 | Verificación de estilo computado |
| 14:24 | Íconos «Diligenciar…» | PDR-017 | t18 |
| 14:35 | «Mis datos» según el tipo de usuario | PDR-018 | t19–t21 |
| 15:14 | Filtros de Informes con catálogos vigentes | PDR-019 | t22 |
| 15:23 | «corregir»: nombres completos en el PDF y encabezado que no se desborda | PDR-019 | t24 + `screenshots/estado-actual/informe-pdf-pagina1.png` |
| 16:01 | Demo con el diseño unificado | PDR-023 | t25 |
| 18:25 | Formulario de reserva con el campo por tipo de usuario, sincronizado | PDR-020 | t26, t27 |
| 18:33 | Plataforma estable con la última versión (diseño unificado) | PDR-023 | t28 |

**Funcionalidades verificadas en el prototipo hoy:** F-02, F-14, F-15, F-16, F-17, F-18, F-19, F-20 y F-25.

Resultado común: sin errores de página en escritorio ni en celular emulado.

### 2026-12-02 y 03 (resumen; el historial verbatim no está disponible)

- Construcción de la plataforma (S01) y del módulo de experiencia (S02).
- Catálogo real (9 tipos, 63 recursos), computadores con códigos de barras, salas en grupo.
- Demo y video; análisis del plano interactivo (S03).
- Propuesta de bienvenida (S04); paquete descargable y documento de contexto (S00).
- Especificación de unificación (S05).

## Archivos relevantes para retomar

| Archivo | Para qué |
|---|---|
| `CLAUDE.md` | Punto de entrada |
| [../product/project-status.md](../product/project-status.md) | Qué está hecho |
| [open-questions.md](open-questions.md) | Qué falta decidir |
| `specs/001-unified-availability/` | Primera spec SDD |
| `references/original-prototype/prototipo-unificado/js/` | Código legible |
