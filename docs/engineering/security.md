# Seguridad y protección de datos

> Responsabilidad: requisitos de seguridad, controles **existentes** frente a **requeridos**, y hallazgos. Ningún control se declara verificado sin evidencia. **No incluye credenciales ni datos personales.**
>
> **Estados:**
> - `IMPLEMENTED (prototipo)`: existe en el código.
> - `NOT VERIFIED`: no hay prueba de seguridad registrada.
> - `REQUIRED`: requisito para producción, sin implementar.
> - `PROPOSED`: recomendación pendiente de validar.

## Requisitos de origen

Fuentes: S01 §19, S02, S10 §8.
- Autenticación segura y control de acceso por roles.
- Protección de datos personales (Ley 1581 de 2012).
- Validación de formularios.
- Protección contra inyección SQL, XSS y CSRF.
- Registro de actividades administrativas.
- Cifrado de contraseñas, copias de seguridad, control de sesiones y auditoría.
- No mostrar públicamente los datos de quienes reservan.
- No exponer comentarios ni información personal a usuarios no autorizados.

## Estado por área

| Área | Hoy (prototipo) | Estado | Requerido para producción |
|---|---|---|---|
| **Autenticación** | Versión publicada: cuenta Claude del entorno (`user.id()`). Local: sin autenticación | IMPLEMENTED (prototipo), NOT VERIFIED | SSO UAO (Q-007); sesiones con expiración; sin contraseñas propias si el SSO las cubre (REQUIRED) |
| **Autorización y roles** | Rol calculado **en el cliente** (`rol()`): dueño = superadmin, editor = rol de `roles/{uid}` o atención; pestañas filtradas por rol. Reglas del runtime: lectura y escritura propia (`{self}`) y administración para editores | IMPLEMENTED, NOT VERIFIED | Autorización en el servidor por rol, incluidos `responsable` y `analista` (REQUIRED). Precisión: **no** faltan en el enum `rol_app`; `crai_experiencia_schema.sql:7-8` los agrega con `ALTER TYPE … ADD VALUE IF NOT EXISTS` sobre los cuatro de `crai_reserva_schema.sql:6`. Solo faltarían si se ejecutara el esquema base aislado. En el cliente sí hay una dependencia de orden de carga: `base.js` define `ROLN` y `ALL` sin ellos y `modulos.js:23-24` los agrega (R-05) |
| **Datos personales** | La vista pública muestra estados sin identidad (BR-008). Reportes agregados. Encuestas confidenciales sin nombre. Autorización Ley 1581 obligatoria al reservar y en encuestas. Los anónimos no guardan nombre ni correo | IMPLEMENTED | Política de retención y borrado; aviso de privacidad institucional; revisión jurídica (PROPOSED) |
| **Validación de entradas** | Cliente: `validar()`, `validarQ()`, validación de encuestas, limpieza de identificación, listas cerradas para el perfil | IMPLEMENTED (solo cliente) | Validación equivalente en el servidor para **todas** las escrituras (REQUIRED) |
| **XSS** | Plantillas `innerHTML` con escape `esc()` (300+ usos). No hay CSP | IMPLEMENTED parcial, NOT VERIFIED | Auditoría de cada interpolación; CSP; componentes con escape automático (REQUIRED) |
| **Inyección SQL** | No aplica (sin SQL en el prototipo) | — | Consultas parametrizadas (el worker usa `pg` con parámetros: verificar) |
| **CSRF** | No aplica al runtime de artefactos | — | Tokens o cookies SameSite según el stack (REQUIRED) |
| **Seguridad de las reservas** | Límites, anticipación, capacidad y aprobación validados en el cliente | IMPLEMENTED (cliente) | Re-validar todo en el servidor al crear o modificar (REQUIRED) |
| **Concurrencia y duplicados** | *Lease* sobre `ocupacion/{recurso}__{fecha}` y verificación de franjas antes de escribir (BR-006); `release` si falla la reserva | IMPLEMENTED; probado manualmente según la documentación del 2026-12-03, sin evidencia conservada | Transacción + `EXCLUDE USING gist` (ya escrito en SQL); idempotencia del código de reserva (REQUIRED) |
| **Encuesta por reserva** | Una evaluación por reserva (`fr-<código>`) controlada en el cliente | IMPLEMENTED | `UNIQUE reserva_codigo` y trigger de dueño, estado y fin (ya en `crai_evaluaciones_reserva.sql`) |
| **Secretos** | Ningún secreto en el código. El worker usa variables de entorno (`DATABASE_URL`, `SMTP_*`) y recomienda un gestor de secretos | IMPLEMENTED (diseño) | Gestor de secretos institucional (REQUIRED) |
| **Auditoría** | `auditoria/{fecha}` con acciones administrativas; editable por administradores | IMPLEMENTED, no inmutable | Registro inmutable con usuario, fecha, IP y acción (REQUIRED) |
| **Dependencias** | CDN cdnjs con versiones fijas (qrcodejs 1.0.0, xlsx 0.18.5, jsPDF 2.5.1, AutoTable 3.8.2), **sin SRI**; Google Fonts | IMPLEMENTED | SRI o empaquetado local; revisar avisos de seguridad de SheetJS 0.18.5 antes de producción (PROPOSED) |
| **Frontend** | Sin `eval`; acceso a `localStorage` envuelto en try/catch; notificaciones del navegador con permiso explícito | IMPLEMENTED | CSP, cabeceras de seguridad (REQUIRED) |
| **Backend** | No existe; esquemas SQL con RLS en `reservas`, `perfiles`, `casos` y `respuestas` (convención `auth.uid()`) | Escrito, no ejecutado | Adaptar a la autenticación UAO y probar (REQUIRED) |
| **Copias de seguridad** | Exportación manual de datos (paquete local); sin copias en la versión publicada | — | Política de respaldo de TI (REQUIRED) |

## Hallazgos priorizados

| ID | Hallazgo | Severidad | Acción |
|---|---|---|---|
| SEC-01 | La regla `ocupacion: write interact` permite a cualquier usuario autenticado escribir franjas: bloquear recursos o liberar franjas ajenas | Alta | Producción: solo el servidor escribe la ocupación. Prototipo: monitoreo del personal y no usarla para operación real |
| SEC-02 | El usuario puede escribir su propio `reservas/{uid}` con cualquier estado (por ejemplo, `confirmada` en un recurso con aprobación) sin pasar por `validar()` | Alta | Igual que SEC-01 |
| SEC-03 | `contadores: write interact`: un usuario puede alterar el consecutivo de radicados | Media | Consecutivo en el servidor (`contadores_radicado`) |
| SEC-04 | El rol y la visibilidad de las pestañas se deciden en el cliente; la protección real depende de las reglas del runtime (`admin` = editores) | Media | Autorización en el servidor por rol fino |
| SEC-05 | Sin CSP ni SRI en los scripts externos | Media | Ver «Dependencias» |
| SEC-06 | Datos personales reales (perfiles, reservas, respuestas identificadas) en la base del entorno de artefactos | Media | Revisión de la Ley 1581 y decisión sobre esos datos (Q-019) |
| SEC-07 | **El SQL preparado activa RLS en 5 tablas de 32** (`casos`, `caso_eventos`, `respuestas`, `reservas`, `perfiles`). Quedan sin RLS, entre otras, `tokens_seguimiento` (tokens de acceso a casos), `cola_correos` (direcciones y cuerpos), `evaluaciones_reserva` (comentarios libres, con `REVOKE UPDATE, DELETE` pero sin RLS), `auditoria`, `reserva_historial`, `directorio`, `hallazgos` y `acciones_mejora`. En un alojamiento que expone las tablas por API, cualquier autenticado las leería | Alta | Activar RLS en toda tabla con datos personales y escribir su política antes de ejecutar los esquemas. Verificado por lectura de `despliegue/*.sql` el 2026-12-07; ningún esquema se ha ejecutado |
| SEC-08 | **La función de creación de reserva no existe**: `crai_reserva_schema.sql:114-115` solo la enuncia en un comentario. Como las cinco tablas con RLS tienen únicamente políticas `FOR SELECT`, PostgreSQL deniega toda escritura por omisión: tal como está, el esquema **no puede crear una reserva**, y el control de BR-010…BR-021 en el servidor está sin escribir | Alta | Escribir la función transaccional con `SECURITY DEFINER` y sus políticas de escritura (`023/FR-002`, `023/FR-003`) |
| SEC-09 | Un **nombre propio de persona** está escrito a mano en el botón de perfil de `references/original-prototype/lienzo-bienvenida/Main.dc.html` y `references/original-prototype/paquete-CRAI-Reserva-UAO/propuesta-bienvenida/index.html` (línea 66 de ambos). `references/` es de solo lectura, así que no se corrige ahí: la decisión es del equipo | Media | Decidir con el CRAI si se sustituye por un dato ficticio rotulado en una copia de trabajo, o si el repositorio no se comparte fuera de la institución. No reproducir el nombre en documentos, specs ni capturas |
| SEC-10 | El pie de **todas** las páginas de **todos** los informes en PDF afirma «Datos agregados, sin información personal» (`modulos.js:696`, dentro de `xPDF()`). Verificado el 2026-12-07: de los 12 informes, **3** incluyen la columna `Radicado` — el 7 (quejas y reclamos), el 8 (casos resueltos y pendientes) y el 11 (mantenimiento de equipos). No traen nombres ni correos, pero el radicado identifica un caso y lleva a quien lo puso, así que el pie es impreciso justo donde importa. Agrava el problema que la casilla «Incluir datos personales en la exportación» (`S.dash.pers`) **solo la lee `bResumen`**, es decir el CSV y el Excel del dashboard: los informes en PDF no la consultan y no hay forma de desactivar esa columna | Media | Mitigado en parte: `025/FR-003` avisa en la vista previa, nombrando la columna, antes de descargar. Corregir el texto del pie exige editar `modulos.js` y rompería `024/AC-029`: pendiente de aprobación (`025/T-011`). **Validación en servidor:** cuando exista, el informe debe declarar su nivel de agregación y el servidor decidir si incluye identificadores según el rol de quien lo pide |

## Reglas para agentes

Las reglas operativas están en `.claude/rules/security.md`. Resumen:
- nunca escribir secretos ni datos personales en el repositorio, en la documentación ni en las capturas;
- nunca declarar un control verificado sin prueba;
- toda validación nueva debe tener su equivalente previsto en el servidor.
