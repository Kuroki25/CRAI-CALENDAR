import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { Auditoria } from './auditoria.entity.js';

export interface EntradaAuditoria {
  aplicacion: 'reservas' | 'calendarios';
  entidad: string;
  entidadId: string;
  accion: Auditoria['accion'];
  usuarioId: string | null;
  cambios?: object;
}

/**
 * Escribe la auditoría dentro de la misma transacción que el cambio: si el
 * cambio falla, no queda rastro falso; si se guarda, queda su registro.
 */
@Injectable()
export class AuditoriaService {
  async registrar(em: EntityManager, e: EntradaAuditoria): Promise<void> {
    await em.query(
      `INSERT INTO comun.auditoria (aplicacion, entidad, entidad_id, accion, usuario_id, cambios)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [e.aplicacion, e.entidad, e.entidadId, e.accion, e.usuarioId, JSON.stringify(e.cambios ?? {})],
    );
  }
}
