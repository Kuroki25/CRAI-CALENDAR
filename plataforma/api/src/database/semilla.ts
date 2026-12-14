import type { DataSource } from 'typeorm';
import { hashClave } from '../comun/identidad/clave.js';
import { PermisoAplicacion, type Rol } from '../comun/usuarios/permiso-aplicacion.entity.js';
import { Usuario } from '../comun/usuarios/usuario.entity.js';
import { Area } from '../calendarios/catalogo/area.entity.js';
import { Funcionario } from '../calendarios/catalogo/funcionario.entity.js';
import { Servicio } from '../calendarios/catalogo/servicio.entity.js';
import { aSlug } from '../comun/texto.js';

/** Áreas vigentes (PDR-037). */
export const AREAS = ['Servicios para la Investigación', 'Servicios para el Aprendizaje', 'Desarrollo de Colecciones'];

/**
 * Catálogo nombrado en PDR-037. Las actividades de Break Cultural son eventos
 * programados (no se agendan como cita), como en el prototipo (PDR-036).
 */
export const CATALOGO: Array<{ nombre: string; linea?: string; area?: string; agendable: boolean; duracionMin?: number }> = [
  { nombre: 'Asesoría de Trabajo de Grado', area: 'Servicios para la Investigación', agendable: true, duracionMin: 60 },
  { nombre: 'Reserva de iPad', area: 'Servicios para el Aprendizaje', agendable: true, duracionMin: 60 },
  { nombre: 'Break Cultural', linea: 'Break Cultural', agendable: false, duracionMin: 60 },
  { nombre: 'Cine Foro', linea: 'Break Cultural', agendable: false, duracionMin: 120 },
  { nombre: 'Empelículate', linea: 'Break Cultural', agendable: false, duracionMin: 120 },
  { nombre: 'De cero a código', linea: 'Break Cultural', agendable: false, duracionMin: 90 },
  { nombre: 'Club Infantil', linea: 'Break Cultural', agendable: false, duracionMin: 120 },
  { nombre: 'Familia que lee', linea: 'Break Cultural', agendable: false, duracionMin: 60 },
];

/**
 * Personas **ficticias** para desarrollo y pruebas, rotuladas «(demo)». No son
 * funcionarios reales ni se usan fuera del entorno local.
 */
export const PERSONAS_DEMO: Array<{ nombre: string; correo: string; rol: Rol; area?: string; especialidad?: string; servicio?: string }> = [
  { nombre: 'Administración CRAI (demo)', correo: 'admin@demo.crai.local', rol: 'admin' },
  {
    nombre: 'Ana Prueba (demo)',
    correo: 'ana@demo.crai.local',
    rol: 'funcionario',
    area: 'Servicios para la Investigación',
    especialidad: 'Normas de citación, gestores bibliográficos, trabajo de grado',
    servicio: 'Asesoría de Trabajo de Grado',
  },
  {
    nombre: 'Bruno Ensayo (demo)',
    correo: 'bruno@demo.crai.local',
    rol: 'funcionario',
    area: 'Servicios para el Aprendizaje',
    especialidad: 'Recursos digitales, préstamo de equipos',
    servicio: 'Reserva de iPad',
  },
  { nombre: 'Usuario de la comunidad (demo)', correo: 'usuario@demo.crai.local', rol: 'usuario' },
];

/** Inserta los datos de desarrollo. Es idempotente: no duplica si ya existen. */
export async function sembrar(db: DataSource, claveDemo: string): Promise<void> {
  await db.transaction(async (em) => {
    const areas = new Map<string, string>();
    for (const [i, nombre] of AREAS.entries()) {
      let a = await em.findOne(Area, { where: { nombre } });
      a ??= await em.save(Area, em.create(Area, { nombre, slug: aSlug(nombre), orden: i + 1 }));
      areas.set(nombre, a.id);
    }
    const hash = await hashClave(claveDemo);
    const funcionarios = new Map<string, string>();
    for (const p of PERSONAS_DEMO) {
      let u = await em.findOne(Usuario, { where: { correo: p.correo } });
      u ??= await em.save(Usuario, em.create(Usuario, { correo: p.correo, nombre: p.nombre, claveHash: hash }));
      if (!(await em.exists(PermisoAplicacion, { where: { usuarioId: u.id, aplicacion: 'calendarios' } }))) {
        await em.insert(PermisoAplicacion, { usuarioId: u.id, aplicacion: 'calendarios', rol: p.rol });
      }
      if (p.rol === 'funcionario') {
        let f = await em.findOne(Funcionario, { where: { usuarioId: u.id } });
        f ??= await em.save(
          Funcionario,
          em.create(Funcionario, {
            usuarioId: u.id,
            nombre: p.nombre,
            slug: aSlug(p.nombre),
            cargo: 'Bibliotecólogo (demo)',
            especialidad: p.especialidad ?? '',
            areaId: p.area ? areas.get(p.area)! : null,
            agenda: true,
          }),
        );
        if (p.servicio) funcionarios.set(p.servicio, f.id);
      }
    }
    for (const s of CATALOGO) {
      if (await em.exists(Servicio, { where: { slug: aSlug(s.nombre) } })) continue;
      await em.insert(Servicio, {
        nombre: s.nombre,
        slug: aSlug(s.nombre),
        linea: s.linea ?? '',
        areaId: s.area ? areas.get(s.area)! : null,
        funcionarioId: funcionarios.get(s.nombre) ?? null,
        agendable: s.agendable,
        duracionMin: s.duracionMin ?? 30,
      });
    }
  });
}
