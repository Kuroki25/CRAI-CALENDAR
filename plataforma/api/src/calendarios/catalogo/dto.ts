import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator';
import type { Modalidad } from './servicio.entity.js';

const MODALIDADES: Modalidad[] = ['presencial', 'virtual', 'hibrida'];

export class FiltroFuncionariosDto {
  @IsOptional() @IsString() @MaxLength(140) area?: string;
  @IsOptional() @IsString() @MaxLength(180) servicio?: string;
  @IsOptional() @IsString() @MaxLength(100) q?: string;
}

export class FiltroServiciosDto {
  @IsOptional() @IsString() @MaxLength(140) area?: string;
  @IsOptional() @IsIn(['true', 'false']) agendable?: 'true' | 'false';
}

export class CrearServicioDto {
  @IsString() @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' }) @MaxLength(160)
  nombre: string;

  @IsOptional() @IsString() @MaxLength(4000) descripcion?: string;
  @IsOptional() @IsString() @MaxLength(120) linea?: string;
  @IsOptional() @IsUUID('all', { message: 'El área no es válida.' }) areaId?: string | null;
  @IsOptional() @IsUUID('all', { message: 'El funcionario no es válido.' }) funcionarioId?: string | null;
  @IsOptional() @IsBoolean() agendable?: boolean;

  @IsOptional() @Type(() => Number) @IsInt()
  @Min(5, { message: 'La duración mínima es de 5 minutos.' })
  @Max(480, { message: 'La duración máxima es de 480 minutos.' })
  duracionMin?: number;

  @IsOptional() @IsIn(MODALIDADES, { message: 'La modalidad debe ser presencial, virtual o híbrida.' }) modalidad?: Modalidad;
  @IsOptional() @IsString() @MaxLength(200) ubicacion?: string;
}

export class EditarServicioDto extends PartialType(CrearServicioDto) {
  /** Versión que la persona tenía al abrir el formulario (030/FR-010). */
  @Type(() => Number) @IsInt({ message: 'Falta la versión del servicio.' }) @Min(1)
  version: number;

  @IsOptional() @IsBoolean() activo?: boolean;
}
