import 'reflect-metadata';
import { leerEntorno } from './config/entorno.js';
import { crearApp } from './crear-app.js';

const entorno = leerEntorno();
const app = await crearApp(entorno);
await app.listen(entorno.puerto, '127.0.0.1');
