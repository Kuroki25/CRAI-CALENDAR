import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import type { Entorno } from './config/entorno.js';

/** Configura la aplicación igual para el servidor y para las pruebas. */
export async function crearApp(e: Entorno, opciones: { registros?: boolean } = {}): Promise<INestApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.con(e), {
    logger: opciones.registros === false ? false : undefined,
  });
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({ origin: e.webOrigen, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  if (!e.produccion) {
    const doc = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle('API CRAI').setDescription('Backend compartido de Reservas CRAI y Calendarios CRAI').build(),
    );
    SwaggerModule.setup('api/docs', app, doc);
  }
  app.enableShutdownHooks();
  return app;
}
