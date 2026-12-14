/**
 * Pruebas de integración contra PostgreSQL real (docker compose). Crea una
 * base de datos propia por ejecución y la borra al terminar.
 * Cubre 030: AC-028 (permisos por propietario), AC-010 (cambios simultáneos),
 * FR-006 (consulta pública sin datos personales) y FR-007 (auditoría).
 */
import 'reflect-metadata';
import { randomBytes } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Client } from 'pg';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Entorno } from '../src/config/entorno.js';
import { crearApp } from '../src/crear-app.js';
import { opcionesBaseDatos } from '../src/database/opciones.js';
import { sembrar } from '../src/database/semilla.js';

const CLAVE = `clave-${randomBytes(6).toString('hex')}`;
const base = {
  host: process.env.DB_HOST ?? '127.0.0.1',
  puerto: Number(process.env.DB_PORT ?? 5433),
  usuario: process.env.DB_USER ?? 'crai',
  clave: process.env.DB_PASSWORD ?? 'solo-desarrollo',
};
const nombreDb = `crai_prueba_${Date.now()}`;

const entorno: Entorno = {
  puerto: 0,
  produccion: false,
  db: { ...base, nombre: nombreDb },
  jwtSecreto: randomBytes(32).toString('hex'),
  sesionMinutos: 30,
  webOrigen: ['http://localhost:5173'],
};

async function admin(sql: string) {
  const c = new Client({ host: base.host, port: base.puerto, user: base.usuario, password: base.clave, database: 'crai' });
  await c.connect();
  try {
    await c.query(sql);
  } finally {
    await c.end();
  }
}

let app: INestApplication;
let db: DataSource;

async function ingresar(correo: string) {
  const agente = request.agent(app.getHttpServer());
  const r = await agente.post('/api/sesion').send({ correo, clave: CLAVE });
  expect(r.status).toBe(200);
  return agente;
}

beforeAll(async () => {
  await admin(`CREATE DATABASE ${nombreDb}`);
  db = await new DataSource(opcionesBaseDatos(entorno)).initialize();
  await db.runMigrations();
  await sembrar(db, CLAVE);
  app = await crearApp(entorno, { registros: false });
  await app.init();
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db?.destroy();
  await admin(`DROP DATABASE IF EXISTS ${nombreDb} WITH (FORCE)`);
});

describe('consulta pública', () => {
  it('lista las tres áreas de PDR-037', async () => {
    const r = await request(app.getHttpServer()).get('/api/calendarios/areas').expect(200);
    expect(r.body.map((a: { nombre: string }) => a.nombre)).toEqual([
      'Servicios para la Investigación',
      'Servicios para el Aprendizaje',
      'Desarrollo de Colecciones',
    ]);
  });

  it('filtra funcionarios por área y no expone correos ni ids de usuario (FR-006)', async () => {
    const r = await request(app.getHttpServer())
      .get('/api/calendarios/funcionarios?area=servicios-para-la-investigacion')
      .expect(200);
    expect(r.body).toHaveLength(1);
    expect(r.body[0].nombre).toBe('Ana Prueba (demo)');
    const texto = JSON.stringify(r.body);
    expect(texto).not.toContain('@');
    expect(texto).not.toContain('usuarioId');
  });

  it('busca por especialidad', async () => {
    const r = await request(app.getHttpServer()).get('/api/calendarios/funcionarios?q=equipos').expect(200);
    expect(r.body.map((f: { slug: string }) => f.slug)).toEqual(['bruno-ensayo-demo']);
  });

  it('distingue citas de eventos programados', async () => {
    const r = await request(app.getHttpServer()).get('/api/calendarios/servicios?agendable=false').expect(200);
    expect(r.body.every((s: { linea: string }) => s.linea === 'Break Cultural')).toBe(true);
    expect(r.body).toHaveLength(6);
  });

  it('rechaza parámetros desconocidos', async () => {
    await request(app.getHttpServer()).get('/api/calendarios/servicios?otro=1').expect(400);
  });
});

describe('sesión', () => {
  it('rechaza una clave incorrecta con un mensaje que no revela si el correo existe', async () => {
    const r = await request(app.getHttpServer()).post('/api/sesion').send({ correo: 'ana@demo.crai.local', clave: 'x' });
    expect(r.status).toBe(401);
    expect(r.body.message).toBe('Correo o contraseña incorrectos.');
  });

  it('entrega la cookie HttpOnly y devuelve el actor', async () => {
    const r = await request(app.getHttpServer()).post('/api/sesion').send({ correo: 'ana@demo.crai.local', clave: CLAVE });
    expect(r.status).toBe(200);
    expect(String(r.headers['set-cookie'])).toMatch(/crai_sesion=.*HttpOnly/);
    expect(r.body.roles).toEqual({ calendarios: 'funcionario' });
  });

  it('sin sesión la consulta de la sesión responde 204 y con sesión devuelve el actor', async () => {
    await request(app.getHttpServer()).get('/api/sesion').expect(204);
    const agente = await ingresar('ana@demo.crai.local');
    const r = await agente.get('/api/sesion').expect(200);
    expect(r.body.nombre).toBe('Ana Prueba (demo)');
    expect(r.body).not.toHaveProperty('claveHash');
  });
});

describe('gestión de servicios (AC-028)', () => {
  it('sin sesión responde 401 y un usuario de la comunidad recibe 403', async () => {
    await request(app.getHttpServer()).get('/api/calendarios/gestion/servicios').expect(401);
    const u = await ingresar('usuario@demo.crai.local');
    await u.get('/api/calendarios/gestion/servicios').expect(403);
  });

  it('el funcionario ve solo sus servicios', async () => {
    const ana = await ingresar('ana@demo.crai.local');
    const r = await ana.get('/api/calendarios/gestion/servicios').expect(200);
    expect(r.body.map((s: { nombre: string }) => s.nombre)).toEqual(['Asesoría de Trabajo de Grado']);
  });

  it('un funcionario no puede editar ni borrar el servicio de otro; administración sí', async () => {
    const ana = await ingresar('ana@demo.crai.local');
    const adm = await ingresar('admin@demo.crai.local');
    const todos = (await adm.get('/api/calendarios/gestion/servicios').expect(200)).body as Array<{
      id: string;
      nombre: string;
      version: number;
    }>;
    const ipad = todos.find((s) => s.nombre === 'Reserva de iPad')!;
    await ana.patch(`/api/calendarios/gestion/servicios/${ipad.id}`).send({ version: ipad.version, nombre: 'Tomado' }).expect(403);
    await ana.delete(`/api/calendarios/gestion/servicios/${ipad.id}`).expect(403);
    const r = await adm
      .patch(`/api/calendarios/gestion/servicios/${ipad.id}`)
      .send({ version: ipad.version, duracionMin: 45 })
      .expect(200);
    expect(r.body.duracionMin).toBe(45);
    expect(r.body.version).toBe(ipad.version + 1);
  });

  it('el funcionario crea servicios propios y no puede asignarlos a otro', async () => {
    const ana = await ingresar('ana@demo.crai.local');
    const r = await ana.post('/api/calendarios/gestion/servicios').send({ nombre: 'Asesoría en normas APA' }).expect(201);
    expect(r.body.funcionario.nombre).toBe('Ana Prueba (demo)');
    const bruno = (await request(app.getHttpServer()).get('/api/calendarios/funcionarios/bruno-ensayo-demo')).body;
    expect(bruno.nombre).toBe('Bruno Ensayo (demo)');
    const otro = await db.query(`SELECT id FROM calendarios.funcionarios WHERE slug = 'bruno-ensayo-demo'`);
    await ana
      .post('/api/calendarios/gestion/servicios')
      .send({ nombre: 'Servicio ajeno', funcionarioId: otro[0].id })
      .expect(403);
  });

  it('valida los datos con mensajes en español (FR-008)', async () => {
    const ana = await ingresar('ana@demo.crai.local');
    const r = await ana.post('/api/calendarios/gestion/servicios').send({ nombre: 'AB', duracionMin: 2 }).expect(400);
    expect(r.body.message).toEqual(
      expect.arrayContaining(['El nombre debe tener al menos 3 caracteres.', 'La duración mínima es de 5 minutos.']),
    );
  });

  it('detecta un cambio simultáneo y no pierde el primero (AC-010)', async () => {
    const ana = await ingresar('ana@demo.crai.local');
    const [s] = (await ana.get('/api/calendarios/gestion/servicios').expect(200)).body as Array<{ id: string; version: number }>;
    await ana.patch(`/api/calendarios/gestion/servicios/${s.id}`).send({ version: s.version, ubicacion: 'Sala 1' }).expect(200);
    const r = await ana
      .patch(`/api/calendarios/gestion/servicios/${s.id}`)
      .send({ version: s.version, ubicacion: 'Sala 2' })
      .expect(409);
    expect(r.body.actual.ubicacion).toBe('Sala 1');
  });

  it('registra la auditoría de cada cambio con quién lo hizo (FR-007)', async () => {
    const filas = await db.query(
      `SELECT a.accion, u.correo FROM comun.auditoria a JOIN comun.usuarios u ON u.id = a.usuario_id WHERE a.entidad = 'servicio' ORDER BY a.id`,
    );
    expect(filas.length).toBeGreaterThanOrEqual(3);
    expect(filas.map((f: { accion: string }) => f.accion)).toEqual(expect.arrayContaining(['crear', 'editar']));
    const [edicion] = await db.query(
      `SELECT cambios FROM comun.auditoria WHERE accion = 'editar' AND cambios ? 'ubicacion' ORDER BY id LIMIT 1`,
    );
    expect(edicion.cambios.ubicacion).toEqual({ antes: '', despues: 'Sala 1' });
  });

  it('la auditoría no se puede editar ni borrar (AC-007)', async () => {
    await expect(db.query(`UPDATE comun.auditoria SET accion = 'x'`)).rejects.toThrow(/no se puede modificar/);
    await expect(db.query(`DELETE FROM comun.auditoria`)).rejects.toThrow(/no se puede modificar/);
  });

  it('administración borra un servicio y queda auditado (PDR-042)', async () => {
    const adm = await ingresar('admin@demo.crai.local');
    const r = await adm.post('/api/calendarios/gestion/servicios').send({ nombre: 'Servicio temporal' }).expect(201);
    await adm.delete(`/api/calendarios/gestion/servicios/${r.body.id}`).expect(204);
    const a = await db.query(`SELECT accion FROM comun.auditoria WHERE entidad_id = $1 ORDER BY id`, [r.body.id]);
    expect(a.map((x: { accion: string }) => x.accion)).toEqual(['crear', 'borrar']);
  });
});
