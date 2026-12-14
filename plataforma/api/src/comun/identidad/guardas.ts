import {
  type CanActivate,
  createParamDecorator,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { Aplicacion, Rol } from '../usuarios/permiso-aplicacion.entity.js';
import type { Actor } from './actor.js';
import { SesionService } from './sesion.service.js';

export const COOKIE_SESION = 'crai_sesion';
const CLAVE_ROLES = 'crai:roles';

type PeticionConActor = Request & { actor?: Actor | null };

/** Exige sesión y, si se indica, uno de los roles en la aplicación. */
export const RequiereRol = (aplicacion: Aplicacion, roles: Rol[]) => SetMetadata(CLAVE_ROLES, { aplicacion, roles });

/** Inyecta el actor de la petición (o `undefined` en rutas públicas). */
export const ActorActual = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest<PeticionConActor>().actor ?? undefined;
});

/**
 * Resuelve la sesión de la cookie en todas las rutas. Las rutas con
 * `@RequiereRol` exigen sesión y rol; las demás son públicas.
 */
@Injectable()
export class GuardaSesion implements CanActivate {
  constructor(
    private readonly sesiones: SesionService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<PeticionConActor>();
    const token = (req.cookies as Record<string, string> | undefined)?.[COOKIE_SESION];
    req.actor = await this.sesiones.actorDesdeToken(token);
    const exige = this.reflector.getAllAndOverride<{ aplicacion: Aplicacion; roles: Rol[] } | undefined>(CLAVE_ROLES, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!exige) return true;
    if (!req.actor) throw new UnauthorizedException('Tu sesión terminó. Ingresa de nuevo.');
    const rol = req.actor.roles[exige.aplicacion];
    if (!rol || !exige.roles.includes(rol)) {
      throw new ForbiddenException('No tienes permiso para esta acción.');
    }
    return true;
  }
}
