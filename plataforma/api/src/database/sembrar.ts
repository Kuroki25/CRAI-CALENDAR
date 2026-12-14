import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { leerEntorno } from '../config/entorno.js';
import { opcionesBaseDatos } from './opciones.js';
import { sembrar } from './semilla.js';

/** `npm run sembrar`: datos ficticios para desarrollo local. Nunca en producción. */
const entorno = leerEntorno();
if (entorno.produccion) throw new Error('La siembra de demostración no se ejecuta en producción.');
const clave = process.env.SEMILLA_CLAVE;
if (!clave || clave.length < 10) throw new Error('Define SEMILLA_CLAVE (10 caracteres o más) para las cuentas de demostración.');

const db = await new DataSource(opcionesBaseDatos(entorno)).initialize();
try {
  await db.runMigrations();
  await sembrar(db, clave);
  console.log('Datos de demostración listos.');
} finally {
  await db.destroy();
}
