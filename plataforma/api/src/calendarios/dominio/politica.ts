import type { Rol } from '../../comun/usuarios/permiso-aplicacion.entity.js';

export interface ActorCalendarios {
  rol: Rol | undefined;
  /** Ficha de funcionario de quien actúa, si tiene una. */
  funcionarioId: string | null;
}

const ADMIN: Rol[] = ['admin', 'superadmin'];

/**
 * PDR-038 / 030/FR-018: cada funcionario gestiona solo sus servicios;
 * administración gestiona todos. Nadie más gestiona servicios.
 */
export function puedeGestionarServicio(actor: ActorCalendarios, servicio: { funcionarioId: string | null }): boolean {
  if (actor.rol && ADMIN.includes(actor.rol)) return true;
  return actor.rol === 'funcionario' && actor.funcionarioId !== null && servicio.funcionarioId === actor.funcionarioId;
}

/**
 * Al crear: el funcionario solo crea servicios propios; administración puede
 * asignarlos a cualquiera o dejarlos sin funcionario.
 */
export function funcionarioAsignable(actor: ActorCalendarios, pedido: string | null | undefined): string | null {
  if (actor.rol && ADMIN.includes(actor.rol)) return pedido ?? null;
  if (actor.rol === 'funcionario' && actor.funcionarioId) {
    if (pedido && pedido !== actor.funcionarioId) throw new PermisoDenegado();
    return actor.funcionarioId;
  }
  throw new PermisoDenegado();
}

export class PermisoDenegado extends Error {
  constructor() {
    super('No tienes permiso para gestionar este servicio.');
  }
}
