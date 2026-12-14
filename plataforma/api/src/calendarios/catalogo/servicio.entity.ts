import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { Area } from './area.entity.js';
import type { Funcionario } from './funcionario.entity.js';

export type Modalidad = 'presencial' | 'virtual' | 'hibrida';

/**
 * Servicio del catálogo (PDR-037). `agendable` distingue la cita con un
 * funcionario (030/FR-011) del evento programado (030/FR-012).
 * `version` sirve para detectar cambios simultáneos (030/FR-010).
 */
@Entity({ schema: 'calendarios', name: 'servicios' })
export class Servicio {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 160 })
  nombre: string;

  @Column({ type: 'varchar', length: 180 })
  slug: string;

  @Column({ type: 'text', default: '' })
  descripcion: string;

  /** Agrupación de la oferta, por ejemplo «Break Cultural» (PDR-037). */
  @Column({ type: 'varchar', length: 120, default: '' })
  linea: string;

  @Column({ name: 'area_id', type: 'uuid', nullable: true })
  areaId: string | null;

  @ManyToOne('Area', { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'area_id' })
  area: Area | null;

  @Column({ name: 'funcionario_id', type: 'uuid', nullable: true })
  funcionarioId: string | null;

  @ManyToOne('Funcionario', { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'funcionario_id' })
  funcionario: Funcionario | null;

  @Column({ type: 'boolean', default: true })
  agendable: boolean;

  @Column({ name: 'duracion_min', type: 'integer', default: 30 })
  duracionMin: number;

  @Column({ type: 'varchar', length: 12, default: 'presencial' })
  modalidad: Modalidad;

  @Column({ type: 'varchar', length: 200, default: '' })
  ubicacion: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @Column({ type: 'integer', default: 1 })
  version: number;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
  actualizadoEn: Date;
}
