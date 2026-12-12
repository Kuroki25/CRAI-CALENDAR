-- CRAI · Módulo de Estadísticas de Usabilidad y Experiencia del Usuario
-- Extiende crai_reserva_schema.sql: reutiliza perfiles, tipos_usuario, auditoria, cola_correos y es_personal().
-- No crea bases de usuarios ni de servicios duplicadas.

ALTER TABLE perfiles ADD COLUMN IF NOT EXISTS facultad text, ADD COLUMN IF NOT EXISTS semestre smallint,
  ADD COLUMN IF NOT EXISTS dependencia text, ADD COLUMN IF NOT EXISTS estado text NOT NULL DEFAULT 'activo';
ALTER TYPE rol_app ADD VALUE IF NOT EXISTS 'responsable';
ALTER TYPE rol_app ADD VALUE IF NOT EXISTS 'analista';

-- Directorio importado (Excel/CSV): el código institucional es único, por eso reimportar actualiza y no duplica.
CREATE TABLE directorio (codigo text PRIMARY KEY, nombre text NOT NULL, correo text, tipo_usuario_id uuid REFERENCES tipos_usuario(id),
  programa text, facultad text, semestre smallint, dependencia text, estado text NOT NULL DEFAULT 'activo',
  perfil_id uuid UNIQUE REFERENCES perfiles(id), fecha_registro timestamptz NOT NULL DEFAULT now());
CREATE TABLE programas (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nombre text NOT NULL UNIQUE, facultad text NOT NULL, activo boolean NOT NULL DEFAULT true);

-- Servicios evaluables, enlazables con CRAI Reserva para medir uso real
CREATE TABLE serv_categorias (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nombre text NOT NULL, orden int DEFAULT 0, activo boolean NOT NULL DEFAULT true);
CREATE TABLE servicios (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), categoria_id uuid NOT NULL REFERENCES serv_categorias(id), nombre text NOT NULL,
  descripcion text, responsable text, orden int DEFAULT 0, indicadores text[] NOT NULL DEFAULT '{csat,nps,ces}',
  grupo_reserva_id uuid REFERENCES grupos(id), categoria_reserva_id uuid REFERENCES categorias(id),
  activo boolean NOT NULL DEFAULT true, eliminado boolean NOT NULL DEFAULT false);

-- Encuestas dinámicas: estructura en JSONB (secciones, preguntas, lógica condicional), versionada
CREATE TABLE encuestas (id text PRIMARY KEY, titulo text NOT NULL, descripcion text, estado text NOT NULL DEFAULT 'borrador'
    CHECK (estado IN ('borrador','publicada','cerrada')),
  identificacion text NOT NULL DEFAULT 'confidencial', inicio date, fin date, plantilla boolean NOT NULL DEFAULT false,
  poblacion uuid[] NOT NULL DEFAULT '{}', secciones jsonb NOT NULL DEFAULT '[]', preguntas jsonb NOT NULL DEFAULT '[]',
  version int NOT NULL DEFAULT 1, eliminado boolean NOT NULL DEFAULT false, CHECK (fin IS NULL OR inicio IS NULL OR fin >= inicio));
CREATE TABLE encuesta_servicios (encuesta_id text REFERENCES encuestas(id), servicio_id uuid REFERENCES servicios(id), PRIMARY KEY (encuesta_id, servicio_id));

CREATE TABLE respuestas (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), encuesta_id text NOT NULL REFERENCES encuestas(id), encuesta_version int NOT NULL,
  perfil_id uuid REFERENCES perfiles(id),            -- NULL en encuestas confidenciales
  servicio_id uuid REFERENCES servicios(id), tipo_usuario_id uuid, programa text, facultad text, semestre smallint,
  respuestas jsonb NOT NULL DEFAULT '{}', completa boolean NOT NULL DEFAULT false, iniciada timestamptz NOT NULL DEFAULT now(), finalizada timestamptz);
CREATE INDEX respuestas_periodo ON respuestas (finalizada) WHERE completa;

-- Casos (PQRSF) con radicado consecutivo único por año, sin carreras: secuencia + tabla de contadores
CREATE TABLE contadores_radicado (anio int PRIMARY KEY, ultimo int NOT NULL DEFAULT 0);
CREATE FUNCTION siguiente_radicado() RETURNS text LANGUAGE plpgsql AS $$
DECLARE n int; y int := extract(year FROM now());
BEGIN
  INSERT INTO contadores_radicado (anio, ultimo) VALUES (y, 1)
  ON CONFLICT (anio) DO UPDATE SET ultimo = contadores_radicado.ultimo + 1 RETURNING ultimo INTO n;
  RETURN format('CRAI-%s-%s', y, lpad(n::text, 5, '0'));
END $$;

CREATE TYPE estado_caso AS ENUM ('recibido','pendiente_revision','en_gestion','asignado','requiere_info','escalado','en_solucion','resuelto','cerrado');
CREATE TABLE casos (radicado text PRIMARY KEY DEFAULT siguiente_radicado(), perfil_id uuid REFERENCES perfiles(id),
  anonimo boolean NOT NULL DEFAULT false, nombre text, correo text, tipo_usuario_id uuid, programa text, facultad text,
  servicio_id uuid REFERENCES servicios(id), tipo text NOT NULL CHECK (tipo IN ('queja','reclamo','sugerencia','felicitacion','informacion','inconveniente')),
  descripcion text NOT NULL, fecha_evento date, autoriza_datos boolean NOT NULL, autoriza_respuesta boolean NOT NULL,
  origen_respuesta_id uuid REFERENCES respuestas(id), estado estado_caso NOT NULL DEFAULT 'recibido', nivel smallint NOT NULL DEFAULT 1 CHECK (nivel BETWEEN 1 AND 3),
  nivel_desde timestamptz NOT NULL DEFAULT now(), responsable_id uuid REFERENCES perfiles(id), solicitud_revision boolean NOT NULL DEFAULT false,
  solucion text, cierre text, satisfaccion_cierre smallint CHECK (satisfaccion_cierre BETWEEN 1 AND 5),
  creado timestamptz NOT NULL DEFAULT now(), actualizado timestamptz NOT NULL DEFAULT now(), resuelto_en timestamptz, cerrado_en timestamptz,
  CHECK (NOT anonimo OR (nombre IS NULL AND correo IS NULL AND NOT autoriza_respuesta)));

-- Línea de tiempo: 'interna' nunca se expone al usuario (política RLS y vista separada)
CREATE TABLE caso_eventos (id bigserial PRIMARY KEY, radicado text NOT NULL REFERENCES casos(radicado), en timestamptz NOT NULL DEFAULT now(),
  autor text NOT NULL CHECK (autor IN ('usuario','crai','sistema')), interna boolean NOT NULL DEFAULT false,
  tipo text NOT NULL, texto text, adjuntos jsonb NOT NULL DEFAULT '[]', por uuid);
CREATE TABLE niveles_escalamiento (nivel smallint PRIMARY KEY CHECK (nivel BETWEEN 1 AND 3), nombre text NOT NULL, correo text,
  horas_objetivo int);  -- sin valores por defecto: se definen según el procedimiento institucional
CREATE TABLE alertas_vencimiento (radicado text REFERENCES casos(radicado), nivel smallint, generada timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (radicado, nivel));

-- Seguimiento por enlace con token seguro y vencimiento (alternativa al SSO)
CREATE TABLE tokens_seguimiento (token_hash bytea PRIMARY KEY, radicado text NOT NULL REFERENCES casos(radicado),
  expira timestamptz NOT NULL, usado timestamptz);

-- Planes de mejoramiento
CREATE TABLE hallazgos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), indicador text NOT NULL, servicio_id uuid REFERENCES servicios(id),
  hallazgo text NOT NULL, oportunidad text NOT NULL, creado timestamptz NOT NULL DEFAULT now());
CREATE TABLE acciones_mejora (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), hallazgo_id uuid NOT NULL REFERENCES hallazgos(id),
  accion text NOT NULL, responsable text NOT NULL, inicio date NOT NULL, limite date NOT NULL, meta text NOT NULL,
  estado text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','ejecucion','finalizado','seguimiento')),
  evidencias text, archivos jsonb NOT NULL DEFAULT '[]', resultado text, CHECK (limite >= inicio));
CREATE TABLE clasificacion_comentarios (clave text PRIMARY KEY, tema text NOT NULL, tono text NOT NULL, revisado_por uuid, en timestamptz NOT NULL DEFAULT now());

-- Notificación automática: cada inserción en caso_eventos visible encola correos (el worker los envía)
CREATE FUNCTION encolar_notificacion_caso() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE c casos;
BEGIN
  SELECT * INTO c FROM casos WHERE radicado = NEW.radicado;
  IF NOT NEW.interna AND NEW.autor = 'crai' AND NOT c.anonimo AND c.autoriza_respuesta AND c.correo IS NOT NULL THEN
    INSERT INTO cola_correos (para, evento, variables) VALUES (c.correo, 'actualizacion_caso', jsonb_build_object('radicado', c.radicado, 'texto', NEW.texto));
  END IF;
  IF NEW.autor = 'usuario' THEN
    INSERT INTO cola_correos (para, evento, variables)
    SELECT valor, 'usuario_agrega', jsonb_build_object('radicado', c.radicado, 'texto', NEW.texto) FROM parametros WHERE clave = 'correo_crai';
  END IF;
  RETURN NEW;
END $$;
CREATE TABLE IF NOT EXISTS parametros (clave text PRIMARY KEY, valor text NOT NULL);
INSERT INTO parametros VALUES ('correo_crai', 'crai@uao.edu.co') ON CONFLICT DO NOTHING;  -- editable desde administración
CREATE TRIGGER t_notif_caso AFTER INSERT ON caso_eventos FOR EACH ROW EXECUTE FUNCTION encolar_notificacion_caso();

-- Alertas de vencimiento: ejecutar con pg_cron cada 15 minutos
CREATE FUNCTION generar_alertas_vencimiento() RETURNS int LANGUAGE sql AS $$
  WITH v AS (
    SELECT c.radicado, c.nivel FROM casos c JOIN niveles_escalamiento n ON n.nivel = c.nivel
    WHERE c.estado NOT IN ('resuelto','cerrado') AND n.horas_objetivo IS NOT NULL
      AND now() > c.nivel_desde + make_interval(hours => n.horas_objetivo)
      AND NOT EXISTS (SELECT 1 FROM alertas_vencimiento a WHERE a.radicado = c.radicado AND a.nivel = c.nivel)),
  ins AS (INSERT INTO alertas_vencimiento (radicado, nivel) SELECT radicado, nivel FROM v RETURNING radicado, nivel),
  q AS (INSERT INTO cola_correos (para, evento, variables)
        SELECT n.correo, 'alerta_vencimiento', jsonb_build_object('radicado', i.radicado, 'nivel', i.nivel)
        FROM ins i JOIN niveles_escalamiento n ON n.nivel = LEAST(i.nivel + 1, 3) WHERE n.correo IS NOT NULL RETURNING 1)
  SELECT count(*)::int FROM ins;
$$;
-- SELECT cron.schedule('alertas_casos', '*/15 * * * *', 'SELECT generar_alertas_vencimiento()');

-- Seguridad (Ley 1581): cada usuario ve sus casos y solo eventos no internos; personal ve todo; analistas solo agregados.
ALTER TABLE casos ENABLE ROW LEVEL SECURITY;
ALTER TABLE caso_eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE respuestas ENABLE ROW LEVEL SECURITY;
CREATE POLICY casos_propios ON casos FOR SELECT USING (perfil_id = auth.uid() OR es_personal());
CREATE POLICY eventos_visibles ON caso_eventos FOR SELECT USING (
  es_personal() OR (NOT interna AND EXISTS (SELECT 1 FROM casos c WHERE c.radicado = caso_eventos.radicado AND c.perfil_id = auth.uid())));
CREATE POLICY respuestas_propias ON respuestas FOR SELECT USING (perfil_id = auth.uid() OR es_personal());
-- Vista agregada sin datos personales para dashboards y analistas
CREATE VIEW indicadores_respuestas AS
  SELECT r.encuesta_id, r.servicio_id, r.tipo_usuario_id, r.programa, r.facultad, date_trunc('month', r.finalizada) AS mes,
         p->>'indicador' AS indicador, (r.respuestas ->> (p->>'id'))::numeric AS valor
  FROM respuestas r JOIN encuestas e ON e.id = r.encuesta_id, jsonb_array_elements(e.preguntas) p
  WHERE r.completa AND p->>'indicador' IN ('csat','nps','ces') AND (r.respuestas ? (p->>'id'));
