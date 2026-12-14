import { type DynamicModule, Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalendariosModule } from './calendarios/calendarios.module.js';
import { ComunModule } from './comun/comun.module.js';
import type { Entorno } from './config/entorno.js';
import { ENTORNO } from './config/entorno.token.js';
import { opcionesBaseDatos } from './database/opciones.js';

@Global()
@Module({})
class EntornoModule {
  static con(e: Entorno): DynamicModule {
    return { module: EntornoModule, providers: [{ provide: ENTORNO, useValue: e }], exports: [ENTORNO] };
  }
}

/** Backend compartido (ADR-021): módulos comunes + módulos por aplicación. */
@Module({})
export class AppModule {
  static con(e: Entorno): DynamicModule {
    return {
      module: AppModule,
      imports: [EntornoModule.con(e), TypeOrmModule.forRoot(opcionesBaseDatos(e)), ComunModule, CalendariosModule],
    };
  }
}
