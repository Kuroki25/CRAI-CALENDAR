-- CRAI Reserva · Encuesta de experiencia del servicio de reserva de espacios (diciembre de 2026)
-- Una evaluación por reserva, vinculada a la reserva y al usuario que la hizo. Sin datos personales duplicados.
CREATE TABLE IF NOT EXISTS evaluaciones_reserva (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reserva_codigo   text NOT NULL UNIQUE REFERENCES reservas(codigo) ON DELETE RESTRICT,   -- impide más de una evaluación por reserva
  usuario_id       uuid NOT NULL REFERENCES perfiles(id),
  recurso_id       uuid NOT NULL REFERENCES recursos(id),
  categoria_id     uuid NOT NULL REFERENCES categorias(id),
  piso             smallint NOT NULL CHECK (piso BETWEEN 1 AND 3),
  fecha_reserva    date NOT NULL,
  hora_inicio      time NOT NULL,
  hora_fin         time NOT NULL,
  estado_espacio      smallint NOT NULL CHECK (estado_espacio BETWEEN 1 AND 5),
  recursos_mobiliario text NOT NULL CHECK (recursos_mobiliario IN ('Sí, completamente','Sí, parcialmente','No','No aplica')),
  facilidad_reserva   smallint NOT NULL CHECK (facilidad_reserva BETWEEN 1 AND 5),
  tiempo_suficiente   text NOT NULL CHECK (tiempo_suficiente IN ('Sí, fue suficiente','Fue parcialmente suficiente','No fue suficiente')),
  atencion            smallint CHECK (atencion BETWEEN 1 AND 5),          -- NULL = «No recibí atención del personal»
  sin_atencion        boolean NOT NULL DEFAULT false,
  satisfaccion_general smallint NOT NULL CHECK (satisfaccion_general BETWEEN 1 AND 5),
  aspectos_mejorar    text[] NOT NULL DEFAULT '{}',
  otro_aspecto        varchar(200),
  comentario          varchar(1500),
  enviada             timestamptz NOT NULL DEFAULT now(),
  CHECK ((atencion IS NULL) = sin_atencion)
);
CREATE INDEX IF NOT EXISTS evaluaciones_reserva_fecha ON evaluaciones_reserva (fecha_reserva);
CREATE INDEX IF NOT EXISTS evaluaciones_reserva_categoria ON evaluaciones_reserva (categoria_id, piso);

-- Validación en el servidor: solo el dueño de una reserva terminada (no cancelada, no pendiente, no inasistencia) puede evaluarla.
CREATE OR REPLACE FUNCTION validar_evaluacion_reserva() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r reservas%ROWTYPE;
BEGIN
  SELECT * INTO r FROM reservas WHERE codigo = NEW.reserva_codigo;
  IF NOT FOUND THEN RAISE EXCEPTION 'La reserva no existe'; END IF;
  IF r.usuario_id <> NEW.usuario_id THEN RAISE EXCEPTION 'Solo puedes evaluar tus propias reservas'; END IF;
  IF r.estado NOT IN ('confirmada','en_curso','finalizada') THEN RAISE EXCEPTION 'Esta reserva no admite evaluación (estado %)', r.estado; END IF;
  IF r.estado <> 'finalizada' AND upper(r.periodo) > now() THEN RAISE EXCEPTION 'La reserva aún no ha terminado'; END IF;
  -- se toman de la reserva (hora del servidor), no de lo que envíe el navegador
  NEW.recurso_id := r.recurso_id;
  NEW.fecha_reserva := (lower(r.periodo) AT TIME ZONE 'America/Bogota')::date;
  NEW.hora_inicio := (lower(r.periodo) AT TIME ZONE 'America/Bogota')::time;
  NEW.hora_fin := (upper(r.periodo) AT TIME ZONE 'America/Bogota')::time;
  NEW.enviada := now();
  RETURN NEW;
END $$;
CREATE TRIGGER evaluaciones_reserva_validar BEFORE INSERT ON evaluaciones_reserva FOR EACH ROW EXECUTE FUNCTION validar_evaluacion_reserva();
-- Sin UPDATE ni DELETE para usuarios: la evaluación enviada no se modifica.
REVOKE UPDATE, DELETE ON evaluaciones_reserva FROM PUBLIC;
-- Requiere crai_reserva_schema.sql (reservas, perfiles, recursos, categorias). Ejecutar después de ese esquema.
