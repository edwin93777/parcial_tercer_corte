import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Rol } from '../common/enums/rol.enum';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateEventoDto } from './dto/create-evento.dto';
import { EventosService } from './eventos.service';

@ApiTags('Eventos')
@Controller('eventos')
export class EventosController {
  constructor(private readonly eventosService: EventosService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Rol.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear un nuevo evento (Solo ADMIN)' })
  @ApiResponse({ status: 201, description: 'Evento creado exitosamente' })
  create(@Body() createEventoDto: CreateEventoDto) {
    return this.eventosService.create(createEventoDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los eventos activos' })
  @ApiResponse({ status: 200, description: 'Lista de eventos disponibles' })
  findAll() {
    return this.eventosService.findAll();
  }
}
