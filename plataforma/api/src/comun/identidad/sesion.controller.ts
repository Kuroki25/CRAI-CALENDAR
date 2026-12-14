import { Body, Controller, Delete, Get, HttpCode, Inject, Post, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import type { Response } from 'express';
import { ENTORNO } from '../../config/entorno.token.js';
import type { Entorno } from '../../config/entorno.js';
import type { Actor } from './actor.js';
import { ActorActual, COOKIE_SESION } from './guardas.js';
import { SesionService } from './sesion.service.js';

class IngresoDto {
  @IsEmail({}, { message: 'Escribe un correo válido.' })
  @MaxLength(254)
  correo: string;

  @IsString()
  @MinLength(1, { message: 'Escribe tu contraseña.' })
  @MaxLength(200)
  clave: string;
}

@ApiTags('sesión')
@Controller('sesion')
export class SesionController {
  constructor(
    private readonly sesiones: SesionService,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  @Post()
  @HttpCode(200)
  async ingresar(@Body() dto: IngresoDto, @Res({ passthrough: true }) res: Response): Promise<Actor> {
    const { token, actor } = await this.sesiones.ingresar(dto.correo, dto.clave);
    res.cookie(COOKIE_SESION, token, {
      httpOnly: true,
      secure: this.entorno.produccion,
      sameSite: 'lax',
      path: '/',
      maxAge: this.entorno.sesionMinutos * 60_000,
    });
    return actor;
  }

  /** Sesión actual. Sin sesión responde 204: no haber ingresado no es un error. */
  @Get()
  actual(@ActorActual() actor: Actor | undefined, @Res({ passthrough: true }) res: Response): Actor | undefined {
    if (!actor) res.status(204);
    return actor;
  }

  @Delete()
  @HttpCode(204)
  salir(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(COOKIE_SESION, { path: '/' });
  }
}
