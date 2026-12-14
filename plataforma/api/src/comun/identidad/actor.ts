import type { Aplicacion, Rol } from '../usuarios/permiso-aplicacion.entity.js';

/** Quién hace la petición, resuelto en cada solicitud desde la base de datos. */
export interface Actor {
  usuarioId: string;
  nombre: string;
  correo: string;
  roles: Partial<Record<Aplicacion, Rol>>;
}

export const ROLES_GESTION: Rol[] = ['funcionario', 'admin', 'superadmin'];
export const ROLES_ADMIN: Rol[] = ['admin', 'superadmin'];

export function rolEn(actor: Actor | undefined, app: Aplicacion): Rol | undefined {
  return actor?.roles[app];
}

export function esAdmin(actor: Actor | undefined, app: Aplicacion): boolean {
  const r = rolEn(actor, app);
  return r !== undefined && ROLES_ADMIN.includes(r);
}
