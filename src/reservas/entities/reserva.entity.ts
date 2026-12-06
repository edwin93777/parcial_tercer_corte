import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EstadoReserva } from '../../common/enums/estado-reserva.enum';
import { Evento } from '../../eventos/entities/evento.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('reservas')
export class Reserva {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30, unique: true })
  codigo: string;

  @Column({ name: 'cantidad_personas', type: 'int', default: 1 })
  cantidadPersonas: number;

  @Column({
    type: 'enum',
    enum: EstadoReserva,
    default: EstadoReserva.CONFIRMADA,
  })
  estado: EstadoReserva;

  @ManyToOne(() => Usuario, (usuario) => usuario.reservas, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario;

  @ManyToOne(() => Evento, (evento) => evento.reservas, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'evento_id' })
  evento: Evento;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
