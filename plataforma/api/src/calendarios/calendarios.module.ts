import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Area } from './catalogo/area.entity.js';
import { CatalogoGestionController, CatalogoPublicoController } from './catalogo/catalogo.controller.js';
import { CatalogoService } from './catalogo/catalogo.service.js';
import { Funcionario } from './catalogo/funcionario.entity.js';
import { Servicio } from './catalogo/servicio.entity.js';

/** Módulos de Calendarios CRAI (spec 030). Solo escriben en el esquema `calendarios`. */
@Module({
  imports: [TypeOrmModule.forFeature([Area, Funcionario, Servicio])],
  controllers: [CatalogoPublicoController, CatalogoGestionController],
  providers: [CatalogoService],
})
export class CalendariosModule {}
