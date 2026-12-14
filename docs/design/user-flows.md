# Arquitectura de información y recorridos

> Responsabilidad: navegación, rutas, puntos de entrada, relaciones entre pantallas y recorridos por perfil del **estado actual** (2026-12-04). El detalle AS-IS y TO-BE de la consulta de disponibilidad está en [../../specs/001-unified-availability/spec.md](../../specs/001-unified-availability/spec.md) y aquí no se repite.

## Navegación principal

Barra superior fija (implementada):
- logo UAO | CRAI y «Reserva de espacios»;
- enlaces **Inicio · Mis reservas · Tu experiencia · Mis solicitudes · Administración** (este último solo para personal);
- botón rojo **«Reservar espacio ▾»** con menú por pisos.

En la demo se agrega la barra DEMO con «Vista del usuario» y «Vista de administración».

## Rutas

La navegación usa el fragmento de la URL. Fuentes: `route()` en `base.js`, `xRoute()` en `modulos.js` y `unificado.js`.

| Ruta | Pantalla | Quién |
|---|---|---|
| `#inicio` | Inicio: hero, buscador unificado, «Espacios por piso» | Todos |
| `#buscar` | Resultados unificados: resumen, indicadores, grupos, «Espacios disponibles» u «Horario del día», barra «Tu selección» | Todos |
| `#mis-reservas` | Mis reservas y Mis datos | Usuario |
| `#experiencia` | Tu experiencia: encuesta por reserva, otras encuestas, «Cuéntanos cómo podemos mejorar» | Usuario |
| `#encuesta-<id>` | Responder una encuesta | Usuario |
| `#solicitud` | Nueva solicitud o caso | Usuario |
| `#mis-solicitudes` | Seguimiento de casos propios | Usuario |
| `#caso-<radicado>` | Conversación de un caso. El personal lo abre en Administración › Quejas y solicitudes | Dueño o personal |
| `#admin` | Administración: barra lateral por grupos «Reservas» y «Experiencia del usuario» | Personal según rol |

```mermaid
flowchart LR
  subgraph Público
    I[#inicio] -->|Buscar espacios disponibles| B[#buscar]
    Q[Menú «Reservar espacio» por piso] --> B
    P[«Espacios por piso»] --> B
    B -->|Elegir recurso + aceptar recomendaciones| F[Formulario de reserva<br/>panel lateral]
    F -->|Confirmar| C[Confirmación con QR]
  end
  C --> M[#mis-reservas]
  M -->|Evaluar| E[Encuesta de experiencia<br/>modal de 3 pasos]
  X[#experiencia] --> E
  X --> G[#encuesta-enc-general]
  X --> S[#solicitud] --> MS[#mis-solicitudes]
  subgraph Personal
    A[#admin] --> AR[Reservas: calendario, solicitudes,<br/>asistencia, recursos, políticas…]
    A --> AX[Experiencia: dashboard, encuestas,<br/>casos, planes, informes…]
  end
```

## Jerarquía de la pantalla de inicio (implementada)

1. Encabezado con «Reservar espacio».
2. Hero: rótulo «CRAI-Biblioteca UAO», título «Reserva tu espacio en el CRAI», lema e ilustración del banner.
3. **Buscador** (prioridad): Tipo de espacio, Fecha, Hora inicial, Hora final, Personas (− / +), «Buscar espacios disponibles». Debajo, duración calculada y «Más filtros» (piso, características, accesibilidad si existe el dato).
4. «Espacios por piso»: tarjetas con la ilustración de cada piso y sus tipos.

## Pantallas de administración y acceso por rol

La lista completa de pestañas y roles está en [../architecture/current-architecture.md](../architecture/current-architecture.md#roles-y-pestañas).

## Recorridos por perfil

### Estudiante: buscar y reservar (implementado)

```mermaid
sequenceDiagram
  actor U as Estudiante
  participant H as Inicio
  participant R as Resultados (#buscar)
  participant D as Recomendaciones (modal)
  participant F as Formulario (panel)
  participant DB as Base de datos
  U->>H: Tipo, fecha, horas, personas
  H->>R: Buscar (mismo estado S.u)
  R->>DB: Ocupación de la fecha (ocupacion/*__fecha)
  R-->>U: Indicadores + tipos con «x de y disponibles»
  U->>R: Elegir recurso (o franja en «Horario del día»)
  R-->>U: Barra «Tu selección» + aviso de recomendaciones
  U->>D: Leer y aceptar
  D->>F: Continuar con la reserva (Paso 4 de 4)
  F-->>U: Datos precargados del perfil + campo según tipo de usuario
  U->>F: Motivo, autorización Ley 1581, Confirmar
  F->>DB: claim (lease) + reserva + perfil sincronizado
  F-->>U: Código CR-…, QR, recomendaciones aceptadas
```

### Usar el espacio y después (implementado)

1. Llega y el personal valida el QR o el código (Administración › Reservas y asistencia), o marca la inasistencia al procesar las vencidas (BR-034).
2. En salas en grupo se registran los asistentes (BR-035).
3. Diez minutos antes del fin aparece «¡Tu reserva está por finalizar!» (BR-036), si la página está abierta.
4. Al terminar se ofrece la encuesta de 9 preguntas. También queda en Mis reservas y en Tu experiencia (BR-037).
5. Si algo falla, crea una solicitud con radicado y la sigue en Mis solicitudes (BR-051…BR-053). Para un computador, reporta la falla del equipo reservado (BR-041).

### Profesor o investigador

Igual que el estudiante, con 14 días de anticipación. Para la Sala de capacitaciones o Digicampus la reserva queda **pendiente** hasta la aprobación (BR-031).

### Personal de atención

Administración › Calendario de reservas (franjas de todos los recursos; al pulsar una ocupada ve quién reservó) › Reservas y asistencia (validar código, ingreso y salida, entregas, procesar inasistencias, justificar, novedades).

### Responsable de servicio y analista

- **Responsable:** Quejas y solicitudes (casos asignados, conversación, estados) y Planes de acción.
- **Analista:** dashboards, indicadores, respuestas abiertas, informes y resultados de las dos encuestas, sin edición.

### Administrador y superadministrador

Configuran recursos, bloqueos, catálogo, formularios, servicios evaluables y encuestas. El superadministrador además gestiona políticas, usuarios y roles, configuración y auditoría.

## Estados de interacción relevantes

| Contexto | Estados |
|---|---|
| Búsqueda | Sin buscar · validación con error y corrección sugerida · cargando la ocupación de la fecha (`S.u.ocupOk`) · resultados · sin resultados con alternativas |
| Selección | Sin selección · seleccionado (barra «Tu selección») · recomendaciones pendientes o aceptadas · horario ocupado por otra persona mientras tanto (aviso y se quita la selección) |
| Formulario | Cerrado · abierto · errores agrupados · reservando… · confirmada |
| Encuestas | Pendiente · en curso (avance guardado) · enviada · bloqueada por duplicado |

## Prototipo integrado local

Rutas y recorridos que agregan las specs 026–028 en `CRAI-App-Local/`. Vistas del Calendario CRAI en
[../architecture/integrated-prototype.md](../architecture/integrated-prototype.md#calendario-crai-vistas).

| Ruta | Pantalla | Quién |
|---|---|---|
| `index.html` (portada) | Elegir Reserva, Calendario o Computadores del CRAI: es el **punto de acceso común** del modelo (PDR-034) | Todos |
| Reserva `#ingresar`, `#salir`, `#activar=<código>` | Ingreso, salida, activación de cuenta de personal | Todos |
| Reserva `#asesorias` | Asesorías: equipo, filtros y Calendario de actividades | Todos |
| Reserva `#monitoreo-equipos` | Monitoreo de los computadores | Funcionario, administrador |
| Reserva `#reportar-equipo=<id>[&s=<sesión>]` | Reporte de fallo con el equipo ya elegido | Todos (anónimo posible) |
| Calendario `#reservar-<slug>`, `#p-<slug>` | Elegir fecha de un servicio; página de la persona | Todos |
| Calendario `#inscripciones[-<capId>]` | Inscripción a capacitaciones | Todos; confirmar exige cuenta |
| Calendario `#calendario-publico` | Agenda pública | Todos |
| `equipo/?pc=<id>` | Pantalla del computador (SIMULADOR) | Quien usa el equipo |

### Pedir una asesoría (dos pasos)

```mermaid
flowchart LR
  A[Reserva · Asesorías] --> B[Elegir persona y servicio<br/>«Elegir fecha»]
  B --> C[Calendario · #reservar-slug<br/>elegir día y hora]
  C --> D{¿Con cuenta?}
  D -- No --> E[Ingresar] --> C
  D -- Sí --> F[Confirmada + mensaje<br/>redactado para quien pidió]
```

### Inscribirse a una actividad

Asesorías → Calendario de actividades → actividad → **Inscribirme** → `#inscripciones-<capId>` → confirmar (pide
ingresar si no hay sesión) → «Tu cupo está confirmado» o lista de espera.

### Usar un computador

```mermaid
flowchart LR
  A[equipo · acceso<br/>correo y contraseña] --> B{¿Reserva propia?}
  B -- Sí --> C[Sesión hasta el fin de la reserva<br/>registra llegada]
  B -- No --> D[Sesión de 60 min<br/>recortada por la siguiente reserva]
  C & D --> E[Transcurrido · Restante · Renovar]
  E --> F[Finalizar o vence] --> G[«Tu sesión terminó»]
  E --> H[Reportar fallo] --> I[Radicado CRAI-AAAA-NNNNN]
```

El personal ve todo en `#monitoreo-equipos` y puede «Finalizar sesión».

## Propuestas no implementadas

- **Página de bienvenida completa** (PDR-024): «¿Qué necesitas hoy?», cifras en vivo, pie con datos del CRAI. Está en `references/original-prototype/lienzo-bienvenida/` y `…/paquete-CRAI-Reserva-UAO/propuesta-bienvenida/`.
- **Vista «Plano» por piso** (PDR-025): pendiente de planos reales.
