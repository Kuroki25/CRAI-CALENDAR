# Modelo de dominio

> Responsabilidad: entidades del negocio, relaciones e invariantes, **independientes de la tecnología**. La forma de guardarlas hoy (colecciones) y el esquema relacional preparado están en [data-model.md](data-model.md). Las reglas se citan por ID de [../product/business-rules.md](../product/business-rules.md).

## Contexto de reservas

```mermaid
erDiagram
  UBICACION ||--o{ RECURSO : "está en (piso)"
  GRUPO ||--o{ CATEGORIA : agrupa
  CATEGORIA ||--o{ RECURSO : "tipo de"
  RECURSO }o--o{ CARACTERISTICA : tiene
  RECURSO ||--o{ OCUPACION_DIA : "franjas por fecha"
  RECURSO ||--o{ RESERVA : "se reserva en"
  RECURSO ||--o{ BLOQUEO : "se bloquea en"
  USUARIO ||--o{ RESERVA : hace
  TIPO_USUARIO ||--o{ USUARIO : clasifica
  RESERVA ||--o{ EVENTO_HISTORIAL : registra
  RESERVA ||--o| EVALUACION_RESERVA : "se evalúa una vez"
  GRUPO ||--o{ CAMPO_FORMULARIO : "pide campos"
```

| Entidad | Descripción | Invariantes |
|---|---|---|
| Ubicación | Piso del CRAI (1, 2 o 3) | Hoy 3 activas |
| Grupo | Agrupación visible (Salas, Uso individual, Capacitaciones, Zonas) con campos de formulario propios | Un grupo inactivo oculta sus categorías |
| Categoría (tipo de espacio) | Uno de los 9 tipos reservables | Solo las activas aparecen al usuario |
| Recurso | Sala, cubículo, computador o zona concreta, con código, capacidad, duraciones, anticipación, aprobación, horario propio opcional, estado, reglas, responsable, fotos y código de barras (computadores) | Capacidad > 0; mínimo ≤ máximo; `estado` ∈ {activo, mantenimiento, fuera de servicio} |
| Característica | Wifi, computador, televisor, tomas, HDMI, audiovisual, accesible, trabajo grupal | — |
| Ocupación del día | Franjas de 15 min de un recurso en una fecha, cada una con reserva y estado | **Una franja tiene a lo sumo una reserva** (BR-005, BR-006) |
| Reserva | Solicitud de un usuario sobre un recurso y un rango, con estado, personas, motivo, campos extra, datos del solicitante, aceptación de recomendaciones, ingreso y salida, asistentes | Rango libre al crearse (BR-004); duración, anticipación y capacidad válidas (BR-014…BR-016); límites por tipo (BR-017); estados según el ciclo (BR-030…BR-034) |
| Bloqueo | Indisponibilidad administrativa o mantenimiento de un recurso en un rango | No se cruza con reservas activas (en SQL, `verificar_cruce_bloqueo`) |
| Usuario (perfil) | Persona que reserva o responde: identificación, nombre, correo, tipo y **un** dato de perfil según su tipo | BR-059: no conserva datos de otro tipo |
| Tipo de usuario | Estudiante, Profesor, Administrativo, Egresado, Invitado, Investigador, con anticipación y límites | Valores editables |
| Rol | Permiso del personal: superadmin, admin, atención, responsable, analista | El usuario normal no tiene rol |
| Evaluación de reserva | Respuestas a las 9 preguntas de la encuesta de experiencia (`fr-<código>`) | Una por reserva; solo si la reserva terminó y no fue cancelada (BR-037) |

## Contexto de experiencia del usuario

```mermaid
erDiagram
  CATEGORIA_SERVICIO ||--o{ SERVICIO : agrupa
  ENCUESTA }o--o{ SERVICIO : evalúa
  ENCUESTA ||--o{ SECCION : organiza
  ENCUESTA ||--o{ PREGUNTA : contiene
  USUARIO ||--o{ RESPUESTA : responde
  ENCUESTA ||--o{ RESPUESTA : recibe
  USUARIO ||--o{ CASO : radica
  SERVICIO ||--o{ CASO : "relacionado con"
  CASO ||--o{ EVENTO_CASO : conversación
  CASO }o--o| RESPUESTA : "originado en"
  HALLAZGO ||--o{ ACCION_MEJORA : "se atiende con"
  CORREO_EN_COLA }o--|| CASO : notifica
```

| Entidad | Invariantes |
|---|---|
| Servicio y categoría de servicio | Lo retirado se desactiva, no se borra (PDR-010) |
| Encuesta | Estado borrador, publicada o cerrada; identificada o confidencial; población (tipos de usuario); asistente por secciones opcional; versión de preguntas |
| Pregunta | Tipos: única, múltiple, servicio (1–5), csat, nps (0–10), ces, Likert, frecuencia, valor, sí/no, abierta, larga. Indicador asociado (csat, nps, ces). Condicional opcional `cond:{q, vals}` |
| Respuesta | Guarda el perfil del momento (tipo y un dato) y no duplica datos personales si la encuesta es confidencial |
| Caso (PQRSF) | Radicado `CRAI-AAAA-NNNNN` único y consecutivo por año (BR-051); tipo y estado (BR-050, BR-052); anónimo sin nombre ni correo; nivel de escalamiento 1–3 |
| Evento de caso | Autor: usuario, CRAI o sistema; las respuestas siguen en el mismo caso (BR-053) |
| Hallazgo y acción de mejora | Estados de la acción: pendiente, en ejecución, finalizado, en seguimiento |
| Correo en cola | No pasa a «enviado» sin la confirmación del servidor de correo (BR-055) |

## Catálogos de perfil

Programa académico (98), Facultad / Instituto de Idiomas (6), Dependencia (29) y Tipo de visitante (1). La relación programa → facultad no existe (Q-004). Hay una duplicación con la colección `programas` (75) y con `FACS` (4): TD-001.

## Agregados y límites transaccionales (recomendación)

Esta sección es `PROPOSED`, para producción. No está implementada.

- **Reserva + ocupación del recurso:** deben confirmarse en **una sola transacción** del lado servidor. La restricción de no solapamiento ya está escrita en SQL (`EXCLUDE USING gist (recurso_id WITH =, periodo WITH &&)`).
- **Caso + radicado:** el consecutivo se genera en el servidor (tabla `contadores_radicado`).
- **Perfil:** se actualiza como un todo según el tipo (BR-059).

## Prototipo integrado (Calendario CRAI, cuentas y sesiones de uso)

Contextos que agrega el prototipo integrado; colecciones en [data-model.md](data-model.md#3-prototipo-integrado-local-calendario-crai-y-capa-fusion):

- **Atención y asesorías** (Calendario CRAI): Profesional (perfil, miembro del equipo) → ofrece Servicios → con Disponibilidad → genera Reuniones con un Contacto. Las Solicitudes se asignan a un Área y un Profesional por Reglas.
- **Formación**: Capacitación (facilitador, área, cupo) → Inscripciones (inscrito, espera, cancelado, asistió) → Constancia.
- **Identidad**: Cuenta (rol usuario, funcionario, administrador) → Sesión de cuenta. En producción, SSO (Q-007).
- **Uso de computadores**: Equipo (recurso `r-pc-*`) → Sesión de uso (activa, finalizada, vencida) ⇄ Reserva del mismo equipo como **una sola ocupación** (BR-081) → Reporte de fallo (caso con radicado).

Límite transaccional recomendado para producción: iniciar o renovar una sesión de uso y comprobar la reserva del equipo en
la misma transacción, con bloqueo por equipo y por persona (`CRAI-App-Local/CONTRATO-AGENTE.md`, SEC-13).
