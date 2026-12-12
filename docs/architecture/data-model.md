# Modelo de datos

> Responsabilidad: persistencia **actual** (colecciones del runtime y reglas de acceso) y el **esquema relacional preparado** para la institución. Las entidades conceptuales están en [domain-model.md](domain-model.md). No contiene datos personales.

## 1. Persistencia actual (documentos y colecciones)

El mismo modelo se usa en la versión publicada (base del entorno de artefactos) y en el runtime local (`localStorage`). En el paquete, `datos/catalogo.json` contiene el catálogo exportable (11 colecciones, sin datos personales).

### Catálogo y configuración

Lectura pública, escritura por administración.

| Colección o documento | Contenido | Registros (catálogo real) |
|---|---|---|
| `cfg/general` | Horario (`aperturaMin` 420, `cierreMin` 1260, `dias`), `intervaloMin`, `toleranciaMin` 15, `cancelacionMinAntes` 30, `entreReservasMin` 0, `motivos[7]`, `correo.estado`, `logoAssetId`, `nombre` | 1 |
| `cfg/experiencia` | `correoCRAI`, `urlPublica`, `positivos` [4,5], `niveles[3]` (sin correos ni plazos), `causasHardware[10]`, `causasSoftware[8]`, `correoEstado` | 1 |
| `ubicaciones` | `nombre`, `piso`, `orden`, `activo`, `eliminado` | 3 |
| `grupos` | `nombre`, `descripcion`, `icono`, `clase`, `campos[]` (campos extra del formulario), `orden` | 5 (1 inactivo) |
| `categorias` | `nombre`, `grupoId`, `descripcion`, `campos[]`, `orden` | 17 (9 activas) |
| `caracteristicas` | `nombre`, `icono` | 8 |
| `recursos` | `codigo`, `nombre`, `categoriaId`, `ubicacionId`, `capacidad`, `duracionMinMin`, `duracionMaxMin`, `anticipacionDias`, `requiereAprobacion`, `estado`, `caracteristicas[]`, `descripcion`, `equipamiento`, `reglas`, `responsable`, `fotoAssetId?`, `codigoBarras?`, `codigoBarrasProvisional?`, `marca`, `modelo`, `demo` | 64 (63 activos) |
| `tiposUsuario` | `nombre`, `anticipacionDias`, `maxDia`, `maxSemana`, `orden` | 6 |
| `programas` | Programas académicos editables | 75 ⚠ TD-001 |
| `servCategorias` / `servicios` | Servicios evaluables y su categoría | 5 / 45 |
| `encuestas` | Definición completa: `titulo`, `estado`, `identificacion`, `poblacion`, `servicioIds`, `secciones`, `preguntas`, `asistente`, `perfilDinamico`, `versionPreguntas` | 11 (2 publicadas: `enc-general`, `enc-fin-reserva`) |

Patrón común: `activo` / `eliminado` como **borrado lógico** (`C()` filtra los eliminados y `act()` los inactivos).

### Operación

| Colección o documento | Contenido |
|---|---|
| `ocupacion/{recursoId}__{fecha}` | `{recursoId, fecha, slots:{"HHMM":{rid, estado}}}`. `estado` ∈ pendiente, reservado, bloqueado o mantenimiento |
| `reservas/{uid}` | `items:{[codigo]: Reserva}` |
| `perfiles/{uid}` | `nombre`, `codigo`, `correo`, `tipoUsuarioId`, `tipoUsuario`, uno de `programa` (+ `nivelPrograma`, `semestre`, `facultad`), `facultad`, `dependencia` o `tipoVisitante`, `actualizado` |
| `bloqueos/{id}` | Bloqueos y mantenimiento por recurso y rango |
| `roles/{uid}` | `rol` del personal |
| `auditoria/{fecha}` | `entradas:{id:{t, uid, rol, accion, detalle}}` |
| `respuestas/{uid}` | `items:{[rid]: Respuesta}`. Las evaluaciones de reserva usan `rid = fr-<código>` |
| `casos/{uid}` | `items:{[radicado]: Caso}` |
| `cola/{uid}` | `items:{[id]: {para, asunto, cuerpo, evento, radicado, creado, estado}}` |
| `contadores/casos-AAAA` | `{n}`, consecutivo de radicados |
| `casosInternos/{radicado}` | Gestión interna del caso (asignación, nivel, notas) |
| `directorio/{id}` | Directorio de usuarios importado por el CRAI |
| `clasificacion/comentarios` | Revisión humana de la clasificación sugerida |
| `planes/{id}` | Hallazgos y acciones de mejora |

Forma de una **reserva** (`crearReserva` en `base.js`, más extensiones):

```text
{ codigo:"CR-AAMMDD-XXXXX", uid, recursoId, fecha:"AAAA-MM-DD", ini:<min>, fin:<min>, personas, estado,
  creada:<ISO>, datos:{nombre, codigo, correo, tipoUsuarioId, programa, motivo, observaciones,
  perfilCampo?, facultad?, dependencia?, tipoVisitante?, nivelPrograma?, semestre?},
  extra:{<campo del grupo>: valor}, recomendaciones:{aceptadas, fecha, version},
  historial:[{t, accion, por}], checkin?, checkout?, asistentes?, cancelada? }
```

Forma de una **respuesta de encuesta**:

```text
{ encuestaId, servicioId, iniciada, finalizada?, completa, perfil:{tipoUsuarioId, tipoUsuario, programa|facultad|dependencia|tipoVisitante, ...},
  perfilVersion:"2026-12", identificado, datos?:{nombre, codigo, correo}, respuestas:{<idPregunta>: valor} }
```

La **evaluación de reserva** (`fr-<código>`) agrega `evaluacionId`, `reservaId`, `recursoId`, `categoriaId`, `espacio`, `piso`, `fechaReserva`, `horaInicio`, `horaFin` y los campos `estadoEspacio`, `recursosMobiliario`, `facilidadReserva`, `tiempoSuficiente`, `atencion`, `sinAtencion`, `satisfaccionGeneral`, `aspectosMejorar`, `otroAspecto`, `comentario`, `enviada`.

### Reglas de acceso (versión publicada)

Las reglas están declaradas en la publicación (18):

| Ruta | Lectura | Escritura |
|---|---|---|
| (raíz: catálogo, configuración y todo lo no listado) | `view` (cualquiera con acceso a la página) | `admin` (editores) |
| `ocupacion` | `view` | **`interact`** (cualquier usuario autenticado) |
| `reservas`, `perfiles`, `respuestas`, `casos`, `cola` | `admin` | `admin` |
| `reservas/{self}`, `perfiles/{self}`, `respuestas/{self}`, `casos/{self}`, `cola/{self}` | `interact` (solo el dueño) | `interact` (solo el dueño) |
| `contadores` | `interact` | `interact` |
| `casosInternos`, `directorio`, `clasificacion`, `planes`, `auditoria` | `admin` | `admin` |

⚠ Las escrituras de usuario sobre `ocupacion`, `contadores` y su propio documento de `reservas` **no se validan en el servidor**. Ver [../engineering/security.md](../engineering/security.md).

## 2. Esquema relacional preparado (PostgreSQL)

Archivos en `references/original-prototype/paquete-CRAI-Reserva-UAO/despliegue/`. Estado: **escritos, no ejecutados ni probados** (UNKNOWN si compilan sin errores en el PostgreSQL de la UAO).

| Archivo | Contenido principal |
|---|---|
| `crai_reserva_schema.sql` | Extensiones `btree_gist`, `pgcrypto`. Enums `rol_app`, `clase_grupo`, `estado_recurso`, `estado_reserva`, `tipo_bloqueo`. Tablas `ubicaciones`, `grupos`, `categorias`, `caracteristicas`, `tipos_usuario`, `configuracion` (fila única, tolerancia ∈ {10,15,20}), `perfiles`, `recursos` (capacidad > 0, mínimo ≤ máximo), `recurso_caracteristicas`, `reservas` con **`EXCLUDE USING gist (recurso_id WITH =, periodo WITH &&)`**, `bloqueos` (exclusión entre activos), triggers `verificar_cruce_bloqueo`, `reserva_historial`, `auditoria`, `plantillas_correo`, `cola_correos`. Seguridad por fila (RLS) en `reservas` y `perfiles`, con políticas basadas en `auth.uid()` y `es_personal()`. Es la convención de Supabase: hay que adaptarla a la autenticación UAO (ADR-006) |
| `crai_experiencia_schema.sql` | `directorio`, `programas`, `serv_categorias`, `servicios`, `encuestas` (estado), `encuesta_servicios`, `respuestas`, `contadores_radicado`, enum `estado_caso`, `casos` (tipo, nivel 1–3, anónimo sin datos), `caso_eventos`, `niveles_escalamiento`, `alertas_vencimiento`, `tokens_seguimiento`, `hallazgos`, `acciones_mejora`, `clasificacion_comentarios`, `parametros`, trigger `encolar_notificacion_caso` |
| `crai_evaluaciones_reserva.sql` | `evaluaciones_reserva` con `UNIQUE reserva_codigo`, CHECK de escalas y trigger que valida dueño, estado y que la reserva haya terminado. `REVOKE UPDATE/DELETE` |
| `crai_notificaciones_worker.js` | Worker Node 18+ (`pg`, `nodemailer`) que despacha `cola_correos` con `SKIP LOCKED`, usando variables `DATABASE_URL`, `SMTP_*`, `APP_URL` y `MAX_INTENTOS`. Alternativa con Microsoft Graph |

### Brechas entre los documentos y el esquema SQL

Deben resolverse antes de migrar.

- El SQL no incluye todavía:
  - `recomendaciones` de la reserva;
  - campos de perfil dinámico (`dependencia`, `tipoVisitante`, `perfilCampo`);
  - encuesta por secciones (`secciones`, condicionales, avance);
  - catálogos de perfil de 98, 6 y 29 elementos;
  - asistentes de salas en grupo;
  - código de barras de computadores.

  Se buscaron en los tres archivos SQL y no aparecen.
- El tipo de caso del SQL y del código **no** coincide del todo: el `CHECK` de `casos.tipo` en `crai_experiencia_schema.sql` admite 6 tipos, pero `CASO_TIPOS` de `modulos.js` tiene además `mantenimiento`, que `xCrearCaso` sí usa. Un caso de mantenimiento no pasaría el `CHECK` al migrar.
- El enum `rol_app` **sí** termina con los seis roles: `crai_reserva_schema.sql:6` lo crea con `superadmin`, `admin`, `atencion` y `usuario`, y `crai_experiencia_schema.sql:7-8` agrega `responsable` y `analista` con `ALTER TYPE … ADD VALUE IF NOT EXISTS`. Solo faltan si se ejecuta el esquema base aislado.
- Los datos operativos de la versión publicada (reservas de prueba, respuestas) **no** son datos institucionales: no se migran como históricos sin una decisión explícita (Q-019).
