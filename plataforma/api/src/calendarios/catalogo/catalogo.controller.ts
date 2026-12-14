import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Actor } from '../../comun/identidad/actor.js';
import { ROLES_GESTION } from '../../comun/identidad/actor.js';
import { ActorActual, RequiereRol } from '../../comun/identidad/guardas.js';
import { CatalogoService } from './catalogo.service.js';
import { CrearServicioDto, EditarServicioDto, FiltroFuncionariosDto, FiltroServiciosDto } from './dto.js';

/** Consulta pública: sin sesión, sin datos personales (030/FR-006). */
@ApiTags('calendarios · consulta')
@Controller('calendarios')
export class CatalogoPublicoController {
  constructor(private readonly catalogo: CatalogoService) {}

  @Get('areas')
  areas() {
    return this.catalogo.areas();
  }

  @Get('funcionarios')
  funcionarios(@Query() f: FiltroFuncionariosDto) {
    return this.catalogo.funcionarios(f);
  }

  @Get('funcionarios/:slug')
  funcionario(@Param('slug') slug: string) {
    return this.catalogo.funcionario(slug);
  }

  @Get('servicios')
  servicios(@Query() f: FiltroServiciosDto) {
    return this.catalogo.servicios(f);
  }
}

/** Gestión de servicios: funcionario (los suyos) y administración (todos). */
@ApiTags('calendarios · gestión')
@Controller('calendarios/gestion/servicios')
@RequiereRol('calendarios', ROLES_GESTION)
export class CatalogoGestionController {
  constructor(private readonly catalogo: CatalogoService) {}

  @Get()
  lista(@ActorActual() actor: Actor) {
    return this.catalogo.misServicios(actor);
  }

  @Post()
  crear(@ActorActual() actor: Actor, @Body() dto: CrearServicioDto) {
    return this.catalogo.crear(actor, dto);
  }

  @Patch(':id')
  editar(@ActorActual() actor: Actor, @Param('id', ParseUUIDPipe) id: string, @Body() dto: EditarServicioDto) {
    return this.catalogo.editar(actor, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  borrar(@ActorActual() actor: Actor, @Param('id', ParseUUIDPipe) id: string) {
    return this.catalogo.borrar(actor, id);
  }
}
