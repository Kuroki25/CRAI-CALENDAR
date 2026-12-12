-- CRAI Reserva · Esquema PostgreSQL para despliegue institucional (Supabase o PostgreSQL UAO)
-- La regla anti doble reserva la impone el motor (EXCLUDE con rangos), no la interfaz.
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE rol_app        AS ENUM ('superadmin','admin','atencion','usuario');
CREATE TYPE clase_grupo    AS ENUM ('espacio','equipo','evento');
CREATE TYPE estado_recurso AS ENUM ('activo','mantenimiento','fuera_servicio');
CREATE TYPE estado_reserva AS ENUM ('pendiente','confirmada','en_curso','finalizada','cancelada','rechazada','inasistencia','justificada');
CREATE TYPE tipo_bloqueo   AS ENUM ('mantenimiento','bloqueado');

-- Catálogo configurable (nada queda escrito en el código)
CREATE TABLE ubicaciones (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nombre text NOT NULL, piso int NOT NULL, orden int DEFAULT 0,
  activo boolean NOT NULL DEFAULT true, eliminado boolean NOT NULL DEFAULT false, creado timestamptz NOT NULL DEFAULT now());
CREATE TABLE grupos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nombre text NOT NULL, descripcion text, clase clase_grupo NOT NULL DEFAULT 'espacio',
  icono text, orden int DEFAULT 0, campos jsonb NOT NULL DEFAULT '[]', activo boolean NOT NULL DEFAULT true, eliminado boolean NOT NULL DEFAULT false);
CREATE TABLE categorias (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), grupo_id uuid NOT NULL REFERENCES grupos(id), nombre text NOT NULL,
  descripcion text, campos jsonb NOT NULL DEFAULT '[]', activo boolean NOT NULL DEFAULT true, eliminado boolean NOT NULL DEFAULT false);
CREATE TABLE caracteristicas (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nombre text NOT NULL, icono text,
  activo boolean NOT NULL DEFAULT true, eliminado boolean NOT NULL DEFAULT false);
CREATE TABLE tipos_usuario (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nombre text NOT NULL UNIQUE,
  max_dia int NOT NULL DEFAULT 2, max_semana int NOT NULL DEFAULT 6, anticipacion_dias int NOT NULL DEFAULT 7,
  activo boolean NOT NULL DEFAULT true, eliminado boolean NOT NULL DEFAULT false);
CREATE TABLE configuracion (id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1), apertura time NOT NULL DEFAULT '07:00', cierre time NOT NULL DEFAULT '21:00',
  dias smallint[] NOT NULL DEFAULT '{1,2,3,4,5,6}', tolerancia_min int NOT NULL DEFAULT 15 CHECK (tolerancia_min IN (10,15,20)),
  cancelacion_min_antes int NOT NULL DEFAULT 30, entre_reservas_min int NOT NULL DEFAULT 0, motivos text[] NOT NULL DEFAULT '{}', logo_url text);

-- Usuarios (enlazado a auth.users en Supabase o al SSO institucional)
CREATE TABLE perfiles (id uuid PRIMARY KEY, nombre text NOT NULL, codigo text NOT NULL, correo text NOT NULL, programa text,
  tipo_usuario_id uuid REFERENCES tipos_usuario(id), rol rol_app NOT NULL DEFAULT 'usuario',
  acepta_datos_en timestamptz NOT NULL, creado timestamptz NOT NULL DEFAULT now());

-- Recursos: espacios, puestos y equipos
CREATE TABLE recursos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), codigo text NOT NULL UNIQUE, nombre text NOT NULL,
  categoria_id uuid NOT NULL REFERENCES categorias(id), ubicacion_id uuid NOT NULL REFERENCES ubicaciones(id),
  descripcion text, capacidad int NOT NULL DEFAULT 1 CHECK (capacidad > 0), equipamiento text, foto_url text,
  apertura time, cierre time, dias smallint[], duracion_min_min int NOT NULL DEFAULT 30, duracion_max_min int NOT NULL DEFAULT 120,
  anticipacion_dias int NOT NULL DEFAULT 7, requiere_aprobacion boolean NOT NULL DEFAULT false,
  estado estado_recurso NOT NULL DEFAULT 'activo', reglas text, responsable text,
  marca text, modelo text, serie text,
  activo boolean NOT NULL DEFAULT true, eliminado boolean NOT NULL DEFAULT false, demo boolean NOT NULL DEFAULT false,
  CHECK (duracion_min_min <= duracion_max_min));
CREATE TABLE recurso_caracteristicas (recurso_id uuid REFERENCES recursos(id), caracteristica_id uuid REFERENCES caracteristicas(id),
  PRIMARY KEY (recurso_id, caracteristica_id));

-- Reservas: una fila por recurso ocupado. Un evento con sala + equipos = varias filas con el mismo grupo_reserva.
CREATE TABLE reservas (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), codigo text NOT NULL UNIQUE,
  grupo_reserva uuid NOT NULL DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES perfiles(id), recurso_id uuid NOT NULL REFERENCES recursos(id),
  periodo tstzrange NOT NULL, personas int NOT NULL CHECK (personas > 0), motivo text, observaciones text,
  datos_extra jsonb NOT NULL DEFAULT '{}', estado estado_reserva NOT NULL,
  checkin_en timestamptz, checkin_por uuid, checkout_en timestamptz, checkout_por uuid, obs_entrega text, obs_devolucion text,
  motivo_rechazo text, creado timestamptz NOT NULL DEFAULT now(),
  -- Garantía central: ningún par de reservas vigentes del mismo recurso se cruza en el tiempo.
  CONSTRAINT sin_cruces EXCLUDE USING gist (recurso_id WITH =, periodo WITH &&)
    WHERE (estado IN ('pendiente','confirmada','en_curso')));
CREATE INDEX reservas_usuario ON reservas (usuario_id, lower(periodo));

CREATE TABLE bloqueos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), recurso_id uuid NOT NULL REFERENCES recursos(id),
  periodo tstzrange NOT NULL, tipo tipo_bloqueo NOT NULL, motivo text, activo boolean NOT NULL DEFAULT true, creado_por uuid,
  CONSTRAINT sin_cruces_bloqueo EXCLUDE USING gist (recurso_id WITH =, periodo WITH &&) WHERE (activo));

-- Un bloqueo no puede montarse sobre reservas vigentes, ni una reserva sobre un bloqueo.
CREATE FUNCTION verificar_cruce_bloqueo() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME = 'reservas' AND NEW.estado IN ('pendiente','confirmada','en_curso') AND EXISTS (
       SELECT 1 FROM bloqueos b WHERE b.activo AND b.recurso_id = NEW.recurso_id AND b.periodo && NEW.periodo) THEN
    RAISE EXCEPTION 'El recurso está bloqueado en ese horario' USING ERRCODE = 'exclusion_violation';
  ELSIF TG_TABLE_NAME = 'bloqueos' AND NEW.activo AND EXISTS (
       SELECT 1 FROM reservas r WHERE r.recurso_id = NEW.recurso_id AND r.periodo && NEW.periodo
         AND r.estado IN ('pendiente','confirmada','en_curso')) THEN
    RAISE EXCEPTION 'Hay reservas vigentes en ese horario' USING ERRCODE = 'exclusion_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER t_res_bloq BEFORE INSERT OR UPDATE ON reservas FOR EACH ROW EXECUTE FUNCTION verificar_cruce_bloqueo();
CREATE TRIGGER t_bloq_res BEFORE INSERT OR UPDATE ON bloqueos FOR EACH ROW EXECUTE FUNCTION verificar_cruce_bloqueo();

-- Historial por reserva y auditoría administrativa
CREATE TABLE reserva_historial (id bigserial PRIMARY KEY, reserva_id uuid NOT NULL REFERENCES reservas(id), en timestamptz NOT NULL DEFAULT now(),
  accion text NOT NULL, por uuid);
CREATE TABLE auditoria (id bigserial PRIMARY KEY, en timestamptz NOT NULL DEFAULT now(), usuario_id uuid, rol rol_app,
  accion text NOT NULL, entidad text, entidad_id text, detalle jsonb);

-- Notificaciones: cola real que consume un worker con SMTP o Microsoft Graph.
CREATE TABLE plantillas_correo (evento text PRIMARY KEY, asunto text NOT NULL, cuerpo text NOT NULL);
CREATE TABLE cola_correos (id bigserial PRIMARY KEY, para text NOT NULL, evento text NOT NULL REFERENCES plantillas_correo(evento),
  variables jsonb NOT NULL, estado text NOT NULL DEFAULT 'pendiente', intentos int NOT NULL DEFAULT 0, error text,
  creado timestamptz NOT NULL DEFAULT now(), enviado timestamptz);

-- Liberación por inasistencia: ejecutar cada 5 minutos con pg_cron.
CREATE FUNCTION procesar_inasistencias() RETURNS int LANGUAGE sql AS $$
  WITH t AS (SELECT tolerancia_min FROM configuracion WHERE id = 1),
  u AS (UPDATE reservas r SET estado = 'inasistencia'
        FROM t WHERE r.estado = 'confirmada' AND r.checkin_en IS NULL
          AND now() > lower(r.periodo) + make_interval(mins => t.tolerancia_min)
        RETURNING r.id)
  SELECT count(*)::int FROM u;
$$;
-- SELECT cron.schedule('inasistencias', '*/5 * * * *', 'SELECT procesar_inasistencias()');

-- Seguridad a nivel de fila (Ley 1581): cada usuario ve solo sus datos; el personal CRAI ve todo.
ALTER TABLE reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE perfiles ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION es_personal() RETURNS boolean LANGUAGE sql STABLE AS
  $$ SELECT EXISTS (SELECT 1 FROM perfiles WHERE id = auth.uid() AND rol <> 'usuario') $$;
CREATE POLICY reservas_propias ON reservas FOR SELECT USING (usuario_id = auth.uid() OR es_personal());
CREATE POLICY perfiles_propios ON perfiles FOR SELECT USING (id = auth.uid() OR es_personal());
-- La disponibilidad pública se expone por una vista sin datos personales:
CREATE VIEW disponibilidad_publica AS
  SELECT recurso_id, periodo, CASE estado WHEN 'pendiente' THEN 'pendiente' ELSE 'reservado' END AS estado
  FROM reservas WHERE estado IN ('pendiente','confirmada','en_curso')
  UNION ALL SELECT recurso_id, periodo, tipo::text FROM bloqueos WHERE activo;
-- Las inserciones de reservas pasan por una función RPC que valida cupos por día y semana, anticipación,
-- duración, horario y capacidad dentro de la misma transacción antes del INSERT.
