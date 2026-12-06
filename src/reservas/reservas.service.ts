import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EstadoReserva } from '../common/enums/estado-reserva.enum';
import { Rol } from '../common/enums/rol.enum';
import { Evento } from '../eventos/entities/evento.entity';
import { UsuariosService } from '../usuarios/usuarios.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { Reserva } from './entities/reserva.entity';

@Injectable()
export class ReservasService {
  constructor(
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
    private readonly usuariosService: UsuariosService,
  ) {}

  async create(
    createReservaDto: CreateReservaDto,
    usuarioId: number,
  ): Promise<Reserva> {
    const cantidadPersonas = createReservaDto.cantidadPersonas ?? 1;
    return this.reservaRepository.manager.transaction(async (manager) => {
      const eventoRepository = manager.getRepository(Evento);
      const evento = await eventoRepository.findOne({
        where: { id: createReservaDto.eventoId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!evento) {
        throw new NotFoundException(
          `Evento con ID ${createReservaDto.eventoId} no encontrado`,
        );
      }

      if (!evento.activo) {
        throw new BadRequestException(
          'El evento no está disponible para reservas',
        );
      }

      const reservaRepository = manager.getRepository(Reserva);
      const reservaActiva = await reservaRepository.findOne({
        where: {
          evento: { id: evento.id },
          usuario: { id: usuarioId },
          estado: EstadoReserva.CONFIRMADA,
        },
      });

      if (reservaActiva) {
        throw new BadRequestException(
          'Este evento ya cuenta con una reserva confirmada',
        );
      }

      if (evento.cupos < cantidadPersonas) {
        throw new BadRequestException(
          `No hay suficientes cupos disponibles. Cupos restantes: ${evento.cupos}`,
        );
      }

      const usuario = await this.usuariosService.findOne(usuarioId);
      evento.cupos -= cantidadPersonas;
      await eventoRepository.save(evento);

      const codigo = `RES-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const reserva = reservaRepository.create({
        codigo,
        cantidadPersonas,
        estado: EstadoReserva.CONFIRMADA,
        evento,
        usuario,
      });

      return reservaRepository.save(reserva);
    });
  }

  async findAll(): Promise<Reserva[]> {
    return this.reservaRepository.find({
      relations: { usuario: true, evento: true },
      order: { id: 'DESC' },
    });
  }

  async cancel(id: number, usuarioId: number, rol: Rol): Promise<Reserva> {
    return this.reservaRepository.manager.transaction(async (manager) => {
      const reservaRepository = manager.getRepository(Reserva);
      const reserva = await reservaRepository.findOne({
        where: { id },
        relations: { usuario: true, evento: true },
      });

      if (!reserva) {
        throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
      }

      if (rol !== Rol.ADMIN && reserva.usuario.id !== usuarioId) {
        throw new ForbiddenException(
          'Solo el propietario o un ADMIN puede cancelar esta reserva',
        );
      }

      if (reserva.estado === EstadoReserva.CANCELADA) {
        throw new BadRequestException('La reserva ya fue cancelada');
      }

      const resultado = await reservaRepository.update(
        { id, estado: EstadoReserva.CONFIRMADA },
        { estado: EstadoReserva.CANCELADA },
      );

      if (resultado.affected !== 1) {
        throw new BadRequestException('La reserva ya fue cancelada');
      }

      await manager
        .getRepository(Evento)
        .increment(
          { id: reserva.evento.id },
          'cupos',
          reserva.cantidadPersonas,
        );

      return { ...reserva, estado: EstadoReserva.CANCELADA };
    });
  }
}
