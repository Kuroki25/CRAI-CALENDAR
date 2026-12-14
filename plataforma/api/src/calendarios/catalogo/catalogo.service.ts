import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { Brackets, type DataSource, type EntityManager, QueryFailedError } from 'typeorm';
import { AuditoriaService } from '../../comun/auditoria/auditoria.service.js';
import type { Actor } from '../../comun/identidad/actor.js';
import { aSlug } from '../../comun/texto.js';
import { type ActorCalendarios, funcionarioAsignable, PermisoDenegado, puedeGestionarServicio } from '../dominio/politica.js';
import { Area } from './area.entity.js';
import type { CrearServicioDto, EditarServicioDto, FiltroFuncionariosDto, FiltroServiciosDto } from './dto.js';
import { Funcionario } from './funcionario.entity.js';
import { Servicio } from './servicio.entity.js';

/** Vista pública: nunca incluye correos ni identificadores de usuario. */
export interface AreaPublica {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string;
}
export interface ServicioPublico {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string;
  linea: string;
  agendable: boolean;
  duracionMin: number;
  modalidad: string;
  ubicacion: string;
  area: AreaPublica | null;
  funcionario: { nombre: string; slug: string } | null;
}
export interface FuncionarioPublico {
  nombre: string;
  slug: string;
  cargo: string;
  especialidad: string;
  presentacion?: string;
  agenda: boolean;
  area: AreaPublica | null;
  servicios: Array<Pick<ServicioPublico, 'nombre' | 'slug' | 'agendable'>>;
}
export interface ServicioGestion extends ServicioPublico {
  funcionarioId: string | null;
  areaId: string | null;
  activo: boolean;
  version: number;
}

const areaPublica = (a: Area | null | undefined): AreaPublica | null =>
  a ? { id: a.id, nombre: a.nombre, slug: a.slug, descripcion: a.descripcion } : null;

function servicioPublico(s: Servicio): ServicioPublico {
  return {
    id: s.id,
    nombre: s.nombre,
    slug: s.slug,
    descripcion: s.descripcion,
    linea: s.linea,
    agendable: s.agendable,
    duracionMin: s.duracionMin,
    modalidad: s.modalidad,
    ubicacion: s.ubicacion,
    area: areaPublica(s.area),
    funcionario: s.funcionario ? { nombre: s.funcionario.nombre, slug: s.funcionario.slug } : null,
  };
}

const servicioGestion = (s: Servicio): ServicioGestion => ({
  ...servicioPublico(s),
  funcionarioId: s.funcionarioId,
  areaId: s.areaId,
  activo: s.activo,
  version: s.version,
});

@Injectable()
export class CatalogoService {
  constructor(
    @InjectDataSource() private readonly db: DataSource,
    private readonly auditoria: AuditoriaService,
  ) {}

  // ------------------------------------------------------------ consulta pública

  async areas(): Promise<AreaPublica[]> {
    const l = await this.db.getRepository(Area).find({ where: { activa: true }, order: { orden: 'ASC', nombre: 'ASC' } });
    return l.map((a) => areaPublica(a)!);
  }

  async funcionarios(f: FiltroFuncionariosDto): Promise<FuncionarioPublico[]> {
    const qb = this.db
      .getRepository(Funcionario)
      .createQueryBuilder('f')
      .leftJoinAndSelect('f.area', 'a')
      .where('f.activo = true')
      .orderBy('f.nombre', 'ASC');
    if (f.area) qb.andWhere('a.slug = :area AND a.activa = true', { area: f.area });
    if (f.q) {
      const q = `%${f.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      qb.andWhere(
        new Brackets((w) =>
          w.where('f.nombre ILIKE :q', { q }).orWhere('f.especialidad ILIKE :q', { q }).orWhere('f.cargo ILIKE :q', { q }),
        ),
      );
    }
    if (f.servicio) {
      qb.andWhere(
        'EXISTS (SELECT 1 FROM calendarios.servicios s WHERE s.funcionario_id = f.id AND s.activo AND s.slug = :srv)',
        { srv: f.servicio },
      );
    }
    const lista = await qb.getMany();
    const servicios = await this.serviciosDe(lista.map((x) => x.id));
    return lista.map((x) => ({
      nombre: x.nombre,
      slug: x.slug,
      cargo: x.cargo,
      especialidad: x.especialidad,
      agenda: x.agenda,
      area: areaPublica(x.area),
      servicios: (servicios.get(x.id) ?? []).map((s) => ({ nombre: s.nombre, slug: s.slug, agendable: s.agendable })),
    }));
  }

  async funcionario(slug: string): Promise<FuncionarioPublico & { servicios: ServicioPublico[] }> {
    const f = await this.db.getRepository(Funcionario).findOne({ where: { slug, activo: true }, relations: { area: true } });
    if (!f) throw new NotFoundException('No encontramos a esa persona.');
    const servicios = (await this.serviciosDe([f.id])).get(f.id) ?? [];
    return {
      nombre: f.nombre,
      slug: f.slug,
      cargo: f.cargo,
      especialidad: f.especialidad,
      presentacion: f.presentacion,
      agenda: f.agenda,
      area: areaPublica(f.area),
      servicios: servicios.map(servicioPublico),
    };
  }

  async servicios(f: FiltroServiciosDto): Promise<ServicioPublico[]> {
    const qb = this.db
      .getRepository(Servicio)
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.area', 'a')
      .leftJoinAndSelect('s.funcionario', 'f')
      .where('s.activo = true')
      .andWhere('(f.id IS NULL OR f.activo = true)')
      .orderBy('s.nombre', 'ASC');
    if (f.area) qb.andWhere('a.slug = :area', { area: f.area });
    if (f.agendable) qb.andWhere('s.agendable = :ag', { ag: f.agendable === 'true' });
    return (await qb.getMany()).map(servicioPublico);
  }

  private async serviciosDe(funcionarioIds: string[]): Promise<Map<string, Servicio[]>> {
    const m = new Map<string, Servicio[]>();
    if (!funcionarioIds.length) return m;
    const l = await this.db
      .getRepository(Servicio)
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.area', 'a')
      .leftJoinAndSelect('s.funcionario', 'f')
      .where('s.activo = true AND s.funcionario_id IN (:...ids)', { ids: funcionarioIds })
      .orderBy('s.nombre', 'ASC')
      .getMany();
    for (const s of l) m.set(s.funcionarioId!, [...(m.get(s.funcionarioId!) ?? []), s]);
    return m;
  }

  // ------------------------------------------------------------ gestión

  async actorCalendarios(actor: Actor): Promise<ActorCalendarios> {
    const f = await this.db.getRepository(Funcionario).findOne({ where: { usuarioId: actor.usuarioId }, select: { id: true } });
    return { rol: actor.roles.calendarios, funcionarioId: f?.id ?? null };
  }

  async misServicios(actor: Actor): Promise<ServicioGestion[]> {
    const ac = await this.actorCalendarios(actor);
    const qb = this.db
      .getRepository(Servicio)
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.area', 'a')
      .leftJoinAndSelect('s.funcionario', 'f')
      .orderBy('s.nombre', 'ASC');
    if (!(ac.rol === 'admin' || ac.rol === 'superadmin')) {
      qb.where('s.funcionario_id = :fid', { fid: ac.funcionarioId ?? '00000000-0000-0000-0000-000000000000' });
    }
    return (await qb.getMany()).map(servicioGestion);
  }

  async crear(actor: Actor, dto: CrearServicioDto): Promise<ServicioGestion> {
    const ac = await this.actorCalendarios(actor);
    let funcionarioId: string | null;
    try {
      funcionarioId = funcionarioAsignable(ac, dto.funcionarioId);
    } catch (e) {
      if (e instanceof PermisoDenegado) throw new ForbiddenException(e.message);
      throw e;
    }
    const id = await this.enTransaccion(async (em) => {
      const slug = await this.slugLibre(em, dto.nombre);
      const r = await em.insert(Servicio, {
        nombre: dto.nombre.trim(),
        slug,
        descripcion: dto.descripcion ?? '',
        linea: dto.linea ?? '',
        areaId: dto.areaId ?? null,
        funcionarioId,
        agendable: dto.agendable ?? true,
        duracionMin: dto.duracionMin ?? 30,
        modalidad: dto.modalidad ?? 'presencial',
        ubicacion: dto.ubicacion ?? '',
      });
      const nuevoId = (r.identifiers[0] as { id: string }).id;
      await this.auditoria.registrar(em, {
        aplicacion: 'calendarios',
        entidad: 'servicio',
        entidadId: nuevoId,
        accion: 'crear',
        usuarioId: actor.usuarioId,
        cambios: { nombre: dto.nombre, funcionarioId },
      });
      return nuevoId;
    });
    return this.servicioGestionPorId(id);
  }

  async editar(actor: Actor, id: string, dto: EditarServicioDto): Promise<ServicioGestion> {
    const ac = await this.actorCalendarios(actor);
    await this.enTransaccion(async (em) => {
      const actual = await em.findOne(Servicio, { where: { id } });
      if (!actual) throw new NotFoundException('El servicio ya no existe.');
      if (!puedeGestionarServicio(ac, actual)) throw new ForbiddenException('No tienes permiso para gestionar este servicio.');
      const esAdmin = ac.rol === 'admin' || ac.rol === 'superadmin';
      if (dto.funcionarioId !== undefined && dto.funcionarioId !== actual.funcionarioId && !esAdmin) {
        throw new ForbiddenException('Solo administración puede asignar el servicio a otra persona.');
      }
      const cambios: Partial<Servicio> = {};
      const antesDespues: Record<string, { antes: unknown; despues: unknown }> = {};
      const campos = ['nombre', 'descripcion', 'linea', 'areaId', 'funcionarioId', 'agendable', 'duracionMin', 'modalidad', 'ubicacion', 'activo'] as const;
      for (const c of campos) {
        const v = dto[c];
        if (v === undefined) continue;
        const nuevo = typeof v === 'string' && c === 'nombre' ? v.trim() : v;
        if (nuevo === actual[c]) continue;
        (cambios as Record<string, unknown>)[c] = nuevo;
        antesDespues[c] = { antes: actual[c], despues: nuevo };
      }
      const r = await em
        .createQueryBuilder()
        .update(Servicio)
        .set({ ...cambios, version: () => 'version + 1', actualizadoEn: () => 'now()' })
        .where('id = :id AND version = :v', { id, v: dto.version })
        .execute();
      if (!r.affected) {
        throw new ConflictException({
          message: 'Otra persona cambió este servicio mientras lo editabas. Revisa los cambios y vuelve a guardar.',
          actual: servicioGestion((await em.findOne(Servicio, { where: { id }, relations: { area: true, funcionario: true } }))!),
        });
      }
      await this.auditoria.registrar(em, {
        aplicacion: 'calendarios',
        entidad: 'servicio',
        entidadId: id,
        accion: 'editar',
        usuarioId: actor.usuarioId,
        cambios: antesDespues,
      });
    });
    return this.servicioGestionPorId(id);
  }

  /** PDR-042: los servicios se pueden borrar; el historial conserva su nombre. */
  async borrar(actor: Actor, id: string): Promise<void> {
    const ac = await this.actorCalendarios(actor);
    await this.enTransaccion(async (em) => {
      const actual = await em.findOne(Servicio, { where: { id } });
      if (!actual) throw new NotFoundException('El servicio ya no existe.');
      if (!puedeGestionarServicio(ac, actual)) throw new ForbiddenException('No tienes permiso para gestionar este servicio.');
      await em.delete(Servicio, { id });
      await this.auditoria.registrar(em, {
        aplicacion: 'calendarios',
        entidad: 'servicio',
        entidadId: id,
        accion: 'borrar',
        usuarioId: actor.usuarioId,
        cambios: { nombre: actual.nombre },
      });
    });
  }

  private async servicioGestionPorId(id: string): Promise<ServicioGestion> {
    const s = await this.db.getRepository(Servicio).findOne({ where: { id }, relations: { area: true, funcionario: true } });
    if (!s) throw new NotFoundException('El servicio ya no existe.');
    return servicioGestion(s);
  }

  private async slugLibre(em: EntityManager, nombre: string): Promise<string> {
    const base = aSlug(nombre) || 'servicio';
    for (let i = 1; ; i++) {
      const slug = i === 1 ? base : `${base}-${i}`;
      if (!(await em.exists(Servicio, { where: { slug } }))) return slug;
    }
  }

  private async enTransaccion<T>(fn: (em: EntityManager) => Promise<T>): Promise<T> {
    try {
      return await this.db.transaction(fn);
    } catch (e) {
      if (e instanceof QueryFailedError && (e.driverError as { code?: string }).code === '23503') {
        throw new BadRequestException('El área o el funcionario indicado no existe.');
      }
      throw e;
    }
  }
}
