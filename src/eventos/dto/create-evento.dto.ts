import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateEventoDto {
  @ApiProperty({
    description: 'Título del evento',
    example: 'Conferencia de Arquitectura Backend',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  titulo: string;

  @ApiPropertyOptional({
    description: 'Descripción del evento',
    example: 'Charla práctica sobre NestJS, TypeORM y despliegue en la nube',
  })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({
    description: 'Fecha y hora del evento en formato ISO 8601',
    example: '2026-12-15T18:00:00Z',
  })
  @IsDateString()
  fecha: string;

  @ApiProperty({
    description: 'Lugar o auditorio donde se realiza el evento',
    example: 'Auditorio Principal ITP',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  lugar: string;

  @ApiPropertyOptional({
    description: 'Cantidad máxima de cupos disponibles',
    example: 50,
    default: 50,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  cupos?: number;
}
