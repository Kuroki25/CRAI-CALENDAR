# Plataforma CRAI

> Responsabilidad: explicar cómo levantar, probar y extender el código de producción de Reservas CRAI y Calendarios CRAI. Las decisiones están en [ADR-019, ADR-020, ADR-021 y ADR-022](../docs/architecture/technical-decisions.md) y los requisitos, en la [spec 030](../specs/030-calendarios-crai-plataforma/spec.md).

| Carpeta | Qué es |
|---|---|
| `api/` | Backend compartido: NestJS 12 (ESM), TypeORM 1 y PostgreSQL. Módulos `comun` (identidad, permisos, auditoría) y `calendarios` |
| `calendarios-web/` | Frontend de Calendarios CRAI: React 19, Vite 8, Tailwind 4, TanStack Query, React Hook Form y Zod |
| `docker-compose.yml` | PostgreSQL 17 **solo para desarrollo y pruebas** (puerto 5433) |

El alojamiento, la operación, la disponibilidad, el RPO y el RTO los define la Dirección de Tecnología (PDR-041). Nada de esta carpeta es infraestructura de producción.

## Requisitos

- Node.js 24.9 o superior (las pruebas usan 24.22.3).
- Docker, para PostgreSQL.

## Levantar en local

```bash
cd plataforma
docker compose up -d --wait            # PostgreSQL en 127.0.0.1:5433

cd api
cp .env.example .env                   # completa DB_PASSWORD, JWT_SECRET (32+ caracteres) y SEMILLA_CLAVE
npm install
npm run sembrar                        # compila, migra y carga datos ficticios de demostración
npm run start:dev                      # API en http://127.0.0.1:3000/api (documentación en /api/docs)

cd ../calendarios-web
npm install
npm run dev                            # http://127.0.0.1:5173 (/api se envía al backend)
```

Cuentas de demostración (ficticias, solo locales; la contraseña es `SEMILLA_CLAVE`):

| Correo | Rol en Calendarios |
|---|---|
| `admin@demo.crai.local` | Administración |
| `ana@demo.crai.local` | Funcionario (Servicios para la Investigación) |
| `bruno@demo.crai.local` | Funcionario (Servicios para el Aprendizaje) |
| `usuario@demo.crai.local` | Usuario de la comunidad |

## Pruebas

```bash
cd api && npm test                     # unitarias (reglas de permisos)
cd api && npm run test:e2e             # integración contra PostgreSQL real; crea y borra su propia base
cd api && npm run typecheck
cd calendarios-web && npm test         # componentes y validaciones
cd calendarios-web && npm run build    # tipos y compilación
```

## Reglas para extender

- **Esquemas por módulo (ADR-021):** `comun` es de los módulos comunes; `calendarios` y, más adelante, `reservas`, de cada aplicación. Ningún módulo escribe en las tablas de otro.
- **Migraciones, nunca `synchronize`.** Cada cambio de esquema es una migración nueva en `api/src/database/migraciones/` y se lista en `index.ts`.
- **Permisos en el servidor.** La interfaz solo oculta; la API decide (`comun/identidad/guardas.ts` y las políticas de `calendarios/dominio/`).
- **Auditoría en la misma transacción** que el cambio (`AuditoriaService.registrar`).
- **Datos personales:** las rutas públicas nunca devuelven correos ni identificadores de usuario. Los datos de demostración son ficticios y rotulados «(demo)».
- **Identidad:** el ingreso con correo y contraseña es el proveedor local de desarrollo. El SSO institucional lo define la Dirección de Tecnología (Q-007) y reemplaza a `SesionService.ingresar` sin cambiar el resto.
