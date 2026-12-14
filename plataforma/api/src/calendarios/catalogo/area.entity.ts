import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Área del CRAI (PDR-037). Se desactiva, no se borra. */
@Entity({ schema: 'calendarios', name: 'areas' })
export class Area {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  nombre: string;

  @Column({ type: 'varchar', length: 140 })
  slug: string;

  @Column({ type: 'text', default: '' })
  descripcion: string;

  @Column({ type: 'integer', default: 0 })
  orden: number;

  @Column({ type: 'boolean', default: true })
  activa: boolean;
}
