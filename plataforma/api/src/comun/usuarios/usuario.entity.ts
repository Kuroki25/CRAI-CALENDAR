import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { PermisoAplicacion } from './permiso-aplicacion.entity.js';

/** Usuario institucional único para las dos aplicaciones (ADR-021). */
@Entity({ schema: 'comun', name: 'usuarios' })
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 254 })
  correo: string;

  @Column({ type: 'varchar', length: 160 })
  nombre: string;

  /** Solo para el proveedor local de desarrollo; con SSO queda vacío (Q-007). */
  @Column({ name: 'clave_hash', type: 'varchar', length: 255, nullable: true, select: false })
  claveHash: string | null;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @OneToMany('PermisoAplicacion', 'usuario')
  permisos: PermisoAplicacion[];
}
