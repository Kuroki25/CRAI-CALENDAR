import type { DataSourceOptions } from 'typeorm';
import type { Entorno } from '../config/entorno.js';
import { ENTIDADES } from './entidades.js';
import { MIGRACIONES } from './migraciones/index.js';

/**
 * Opciones de PostgreSQL comunes a la aplicación, la CLI de migraciones y las
 * pruebas. El esquema se cambia solo con migraciones (nunca `synchronize`).
 */
export function opcionesBaseDatos(e: Entorno): DataSourceOptions {
  return {
    type: 'postgres',
    host: e.db.host,
    port: e.db.puerto,
    database: e.db.nombre,
    username: e.db.usuario,
    password: e.db.clave,
    entities: ENTIDADES,
    migrations: MIGRACIONES,
    synchronize: false,
    migrationsTableName: 'migraciones',
  };
}
