import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Esquemas por módulo (ADR-021): `comun` (identidad, permisos, auditoría) y
 * `calendarios` (catálogo de áreas, funcionarios y servicios).
 */
export class Inicial1765584000000 implements MigrationInterface {
  name = 'Inicial1765584000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE SCHEMA IF NOT EXISTS comun`);
    await q.query(`CREATE SCHEMA IF NOT EXISTS calendarios`);

    await q.query(`
      CREATE TABLE comun.usuarios (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        correo varchar(254) NOT NULL,
        nombre varchar(160) NOT NULL,
        clave_hash varchar(255),
        activo boolean NOT NULL DEFAULT true,
        creado_en timestamptz NOT NULL DEFAULT now()
      )`);
    await q.query(`CREATE UNIQUE INDEX usuarios_correo_uq ON comun.usuarios (lower(correo))`);

    await q.query(`
      CREATE TABLE comun.permisos_aplicacion (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        usuario_id uuid NOT NULL REFERENCES comun.usuarios(id) ON DELETE CASCADE,
        aplicacion varchar(20) NOT NULL CHECK (aplicacion IN ('reservas','calendarios')),
        rol varchar(20) NOT NULL CHECK (rol IN ('usuario','funcionario','admin','superadmin')),
        CONSTRAINT permisos_usuario_aplicacion_uq UNIQUE (usuario_id, aplicacion)
      )`);

    await q.query(`
      CREATE TABLE comun.auditoria (
        id bigserial PRIMARY KEY,
        fecha timestamptz NOT NULL DEFAULT now(),
        aplicacion varchar(20) NOT NULL,
        entidad varchar(60) NOT NULL,
        entidad_id varchar(64) NOT NULL,
        accion varchar(20) NOT NULL,
        usuario_id uuid,
        cambios jsonb NOT NULL DEFAULT '{}'::jsonb
      )`);
    await q.query(`CREATE INDEX auditoria_entidad_idx ON comun.auditoria (entidad, entidad_id, fecha DESC)`);
    // 030/AC-007: la auditoría solo se inserta; ni la aplicación ni nadie con su usuario la edita o borra.
    await q.query(`
      CREATE FUNCTION comun.auditoria_inmutable() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        RAISE EXCEPTION 'La auditoría no se puede modificar ni borrar.';
      END $$`);
    await q.query(`
      CREATE TRIGGER auditoria_inmutable BEFORE UPDATE OR DELETE ON comun.auditoria
      FOR EACH ROW EXECUTE FUNCTION comun.auditoria_inmutable()`);

    await q.query(`
      CREATE TABLE calendarios.areas (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        nombre varchar(120) NOT NULL UNIQUE,
        slug varchar(140) NOT NULL UNIQUE,
        descripcion text NOT NULL DEFAULT '',
        orden integer NOT NULL DEFAULT 0,
        activa boolean NOT NULL DEFAULT true
      )`);

    await q.query(`
      CREATE TABLE calendarios.funcionarios (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        usuario_id uuid UNIQUE REFERENCES comun.usuarios(id) ON DELETE SET NULL,
        nombre varchar(160) NOT NULL,
        slug varchar(180) NOT NULL UNIQUE,
        cargo varchar(160) NOT NULL DEFAULT '',
        especialidad text NOT NULL DEFAULT '',
        presentacion text NOT NULL DEFAULT '',
        area_id uuid REFERENCES calendarios.areas(id) ON DELETE SET NULL,
        agenda boolean NOT NULL DEFAULT false,
        activo boolean NOT NULL DEFAULT true,
        version integer NOT NULL DEFAULT 1
      )`);
    await q.query(`CREATE INDEX funcionarios_area_idx ON calendarios.funcionarios (area_id) WHERE activo`);

    await q.query(`
      CREATE TABLE calendarios.servicios (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        nombre varchar(160) NOT NULL,
        slug varchar(180) NOT NULL UNIQUE,
        descripcion text NOT NULL DEFAULT '',
        linea varchar(120) NOT NULL DEFAULT '',
        area_id uuid REFERENCES calendarios.areas(id) ON DELETE SET NULL,
        funcionario_id uuid REFERENCES calendarios.funcionarios(id) ON DELETE SET NULL,
        agendable boolean NOT NULL DEFAULT true,
        duracion_min integer NOT NULL DEFAULT 30 CHECK (duracion_min BETWEEN 5 AND 480),
        modalidad varchar(12) NOT NULL DEFAULT 'presencial' CHECK (modalidad IN ('presencial','virtual','hibrida')),
        ubicacion varchar(200) NOT NULL DEFAULT '',
        activo boolean NOT NULL DEFAULT true,
        version integer NOT NULL DEFAULT 1,
        creado_en timestamptz NOT NULL DEFAULT now(),
        actualizado_en timestamptz NOT NULL DEFAULT now()
      )`);
    await q.query(`CREATE INDEX servicios_area_idx ON calendarios.servicios (area_id) WHERE activo`);
    await q.query(`CREATE INDEX servicios_funcionario_idx ON calendarios.servicios (funcionario_id)`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP SCHEMA IF EXISTS calendarios CASCADE`);
    await q.query(`DROP SCHEMA IF EXISTS comun CASCADE`);
  }
}
