import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { leerEntorno } from '../config/entorno.js';
import { opcionesBaseDatos } from './opciones.js';

/** Fuente de datos para la CLI de TypeORM (`npm run migraciones`). */
export default new DataSource(opcionesBaseDatos(leerEntorno()));
