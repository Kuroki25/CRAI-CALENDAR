import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';

@ApiTags('salud')
@Controller('salud')
export class SaludController {
  constructor(private readonly db: DataSource) {}

  /** Comprueba que la API responde y que la base de datos está disponible. */
  @Get()
  async salud(): Promise<{ estado: 'ok' }> {
    await this.db.query('SELECT 1');
    return { estado: 'ok' };
  }
}
