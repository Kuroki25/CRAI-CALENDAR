import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Usuario } from './usuario.entity.js';

export type Aplicacion = 'reservas' | 'calendarios';
export type Rol = 'usuario' | 'funcionario' | 'admin' | 'superadmin';

/**
 * Rol de un usuario en una aplicación. Tener acceso a una aplicación no
 * concede permisos en la otra (ADR-021, 030/FR-018).
 */
@Entity({ schema: 'comun', name: 'permisos_aplicacion' })
export class PermisoAplicacion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne('Usuario', 'permisos', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario;

  @Column({ type: 'varchar', length: 20 })
  aplicacion: Aplicacion;

  @Column({ type: 'varchar', length: 20 })
  rol: Rol;
}
