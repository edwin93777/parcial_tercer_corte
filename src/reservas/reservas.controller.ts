import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Rol } from '../common/enums/rol.enum';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { ReservasService } from './reservas.service';

@ApiTags('Reservas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una reserva para un evento (Usuario JWT)' })
  @ApiResponse({ status: 201, description: 'Reserva confirmada exitosamente' })
  @ApiResponse({
    status: 400,
    description: 'Cupos insuficientes o evento inactivo',
  })
  @ApiResponse({ status: 404, description: 'Evento no encontrado' })
  create(
    @Body() createReservaDto: CreateReservaDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reservasService.create(createReservaDto, user.id);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Listar todas las reservas (Solo ADMIN)' })
  @ApiResponse({ status: 200, description: 'Lista completa de reservas' })
  findAll() {
    return this.reservasService.findAll();
  }

  @Patch(':id/cancelar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Rol.USER, Rol.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancelar una reserva propia o como ADMIN' })
  @ApiResponse({ status: 200, description: 'Reserva cancelada exitosamente' })
  @ApiResponse({ status: 400, description: 'La reserva ya estaba cancelada' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({
    status: 403,
    description: 'No tiene permiso para cancelar esta reserva',
  })
  @ApiResponse({ status: 404, description: 'Reserva no encontrada' })
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reservasService.cancel(id, user.id, user.rol);
  }
}
