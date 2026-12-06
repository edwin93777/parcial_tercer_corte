import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsPositive, Min } from 'class-validator';

export class CreateReservaDto {
  @ApiProperty({
    description: 'ID del evento a reservar',
    example: 1,
  })
  @IsInt()
  @IsPositive()
  eventoId: number;

  @ApiPropertyOptional({
    description: 'Cantidad de personas incluidas en la reserva',
    example: 2,
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  cantidadPersonas?: number;
}
