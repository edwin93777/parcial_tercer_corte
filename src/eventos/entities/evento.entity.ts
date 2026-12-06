import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Reserva } from '../../reservas/entities/reserva.entity';

@Entity('eventos')
export class Evento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  titulo: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ type: 'datetime' })
  fecha: Date;

  @Column({ length: 150 })
  lugar: string;

  @Column({ type: 'int', default: 50 })
  cupos: number;

  @Column({ default: true })
  activo: boolean;

  @OneToMany(() => Reserva, (reserva) => reserva.evento)
  reservas: Reserva[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
