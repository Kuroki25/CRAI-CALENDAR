import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Area } from './area.entity.js';

/**
 * Funcionario que ofrece servicios (030/FR-013). Su correo vive en
 * `comun.usuarios` y nunca se expone en la consulta pública.
 */
@Entity({ schema: 'calendarios', name: 'funcionarios' })
export class Funcionario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid', nullable: true })
  usuarioId: string | null;

  @Column({ type: 'varchar', length: 160 })
  nombre: string;

  @Column({ type: 'varchar', length: 180 })
  slug: string;

  @Column({ type: 'varchar', length: 160, default: '' })
  cargo: string;

  @Column({ type: 'text', default: '' })
  especialidad: string;

  @Column({ type: 'text', default: '' })
  presentacion: string;

  @Column({ name: 'area_id', type: 'uuid', nullable: true })
  areaId: string | null;

  @ManyToOne('Area', { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'area_id' })
  area: Area | null;

  /** Si atiende citas (en el prototipo, 4 de 14 personas). */
  @Column({ type: 'boolean', default: false })
  agenda: boolean;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @Column({ type: 'integer', default: 1 })
  version: number;
}
