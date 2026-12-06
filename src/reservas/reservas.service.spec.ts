jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

import { BadRequestException } from '@nestjs/common';
import type {
  DeepPartial,
  EntityManager,
  FindOneOptions,
  Repository,
} from 'typeorm';
import { EstadoReserva } from '../common/enums/estado-reserva.enum';
import { Evento } from '../eventos/entities/evento.entity';
import { UsuariosService } from '../usuarios/usuarios.service';
import { Reserva } from './entities/reserva.entity';
import { ReservasService } from './reservas.service';

describe('ReservasService', () => {
  let service: ReservasService;
  let evento: Evento;
  let eventoRepository: {
    findOne: jest.Mock<Promise<Evento | null>, [FindOneOptions<Evento>]>;
    save: jest.Mock<Promise<Evento>, [DeepPartial<Evento>]>;
  };
  let reservaRepository: {
    manager: EntityManager;
    findOne: jest.Mock<Promise<Reserva | null>, [FindOneOptions<Reserva>]>;
    create: jest.Mock<Reserva, [DeepPartial<Reserva>]>;
    save: jest.Mock<Promise<Reserva>, [DeepPartial<Reserva>]>;
  };
  let usuariosService: Pick<UsuariosService, 'findOne'>;

  beforeEach(() => {
    evento = Object.assign(new Evento(), { id: 1, activo: true, cupos: 10 });
    eventoRepository = {
      findOne: jest
        .fn<Promise<Evento | null>, [FindOneOptions<Evento>]>()
        .mockResolvedValue(evento),
      save: jest
        .fn<Promise<Evento>, [DeepPartial<Evento>]>()
        .mockImplementation((entity) =>
          Promise.resolve(Object.assign(new Evento(), entity)),
        ),
    };

    const repositoryManager = {
      getRepository: (
        entity: unknown,
      ): typeof eventoRepository | typeof reservaRepository =>
        entity === Evento ? eventoRepository : reservaRepository,
    };
    reservaRepository = {
      manager: {
        transaction: (callback: (manager: EntityManager) => Promise<unknown>) =>
          callback(repositoryManager as unknown as EntityManager),
      } as unknown as EntityManager,
      findOne: jest
        .fn<Promise<Reserva | null>, [FindOneOptions<Reserva>]>()
        .mockResolvedValue(null),
      create: jest
        .fn<Reserva, [DeepPartial<Reserva>]>()
        .mockImplementation((entity) => Object.assign(new Reserva(), entity)),
      save: jest
        .fn<Promise<Reserva>, [DeepPartial<Reserva>]>()
        .mockImplementation((entity) =>
          Promise.resolve(Object.assign(new Reserva(), entity)),
        ),
    };
    usuariosService = {
      findOne: jest.fn().mockResolvedValue({ id: 7 }),
    };

    service = new ReservasService(
      reservaRepository as unknown as Repository<Reserva>,
      usuariosService as unknown as UsuariosService,
    );
  });

  it('rejects another confirmed reservation for the same event', async () => {
    reservaRepository.findOne.mockResolvedValue({
      id: 2,
      usuario: { id: 7 },
      estado: EstadoReserva.CONFIRMADA,
    } as Reserva);

    await expect(service.create({ eventoId: 1 }, 7)).rejects.toBeInstanceOf(
      BadRequestException,
    );

    expect(reservaRepository.findOne).toHaveBeenCalledWith({
      where: {
        evento: { id: 1 },
        usuario: { id: 7 },
        estado: EstadoReserva.CONFIRMADA,
      },
    });
    expect(eventoRepository.save).not.toHaveBeenCalled();
    expect(reservaRepository.save).not.toHaveBeenCalled();
  });

  it('allows another user to reserve an event that is already reserved', async () => {
    const reserva = await service.create(
      { eventoId: 1, cantidadPersonas: 2 },
      7,
    );

    expect(eventoRepository.findOne).toHaveBeenCalledWith({
      where: { id: 1 },
      lock: { mode: 'pessimistic_write' },
    });
    expect(eventoRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ cupos: 8 }),
    );
    expect(reservaRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        cantidadPersonas: 2,
        estado: EstadoReserva.CONFIRMADA,
      }),
    );
    expect(reservaRepository.findOne).toHaveBeenCalledWith({
      where: {
        evento: { id: 1 },
        usuario: { id: 7 },
        estado: EstadoReserva.CONFIRMADA,
      },
    });
    expect(reserva.estado).toBe(EstadoReserva.CONFIRMADA);
  });
});
