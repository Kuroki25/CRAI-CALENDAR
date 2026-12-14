import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ENTORNO } from '../config/entorno.token.js';
import type { Entorno } from '../config/entorno.js';
import { Auditoria } from './auditoria/auditoria.entity.js';
import { AuditoriaService } from './auditoria/auditoria.service.js';
import { GuardaSesion } from './identidad/guardas.js';
import { SesionController } from './identidad/sesion.controller.js';
import { SesionService } from './identidad/sesion.service.js';
import { SaludController } from './salud.controller.js';
import { PermisoAplicacion } from './usuarios/permiso-aplicacion.entity.js';
import { Usuario } from './usuarios/usuario.entity.js';

/** Capacidades institucionales comunes a Reservas CRAI y Calendarios CRAI (ADR-021). */
@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario, PermisoAplicacion, Auditoria]),
    JwtModule.registerAsync({
      inject: [ENTORNO],
      useFactory: (e: Entorno) => ({ secret: e.jwtSecreto, signOptions: { expiresIn: `${e.sesionMinutos}m` } }),
    }),
  ],
  controllers: [SesionController, SaludController],
  providers: [SesionService, AuditoriaService, { provide: APP_GUARD, useClass: GuardaSesion }],
  exports: [SesionService, AuditoriaService],
})
export class ComunModule {}
