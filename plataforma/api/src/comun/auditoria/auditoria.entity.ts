import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Registro de quién cambió qué y cuándo (030/FR-007). Solo se inserta. */
@Entity({ schema: 'comun', name: 'auditoria' })
export class Auditoria {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @CreateDateColumn({ type: 'timestamptz' })
  fecha: Date;

  @Column({ type: 'varchar', length: 20 })
  aplicacion: string;

  @Column({ type: 'varchar', length: 60 })
  entidad: string;

  @Column({ name: 'entidad_id', type: 'varchar', length: 64 })
  entidadId: string;

  @Column({ type: 'varchar', length: 20 })
  accion: 'crear' | 'editar' | 'borrar';

  @Column({ name: 'usuario_id', type: 'uuid', nullable: true })
  usuarioId: string | null;

  @Column({ type: 'jsonb', default: {} })
  cambios: Record<string, unknown>;
}
