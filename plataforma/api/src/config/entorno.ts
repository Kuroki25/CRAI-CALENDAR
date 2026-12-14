/**
 * Variables de entorno del backend. Falla al arrancar si falta un valor
 * obligatorio: nunca hay secretos por omisión en el código.
 */
export interface Entorno {
  puerto: number;
  produccion: boolean;
  db: { host: string; puerto: number; nombre: string; usuario: string; clave: string };
  jwtSecreto: string;
  sesionMinutos: number;
  webOrigen: string[];
}

function obligatoria(nombre: string, env: NodeJS.ProcessEnv): string {
  const v = env[nombre];
  if (v === undefined || v === '') {
    throw new Error(`Falta la variable de entorno ${nombre}. Revisa .env.example.`);
  }
  return v;
}

export function leerEntorno(env: NodeJS.ProcessEnv = process.env): Entorno {
  const jwtSecreto = obligatoria('JWT_SECRET', env);
  if (jwtSecreto.length < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres.');
  }
  return {
    puerto: Number(env.PORT ?? 3000),
    produccion: env.NODE_ENV === 'production',
    db: {
      host: env.DB_HOST ?? '127.0.0.1',
      puerto: Number(env.DB_PORT ?? 5433),
      nombre: env.DB_NAME ?? 'crai',
      usuario: env.DB_USER ?? 'crai',
      clave: obligatoria('DB_PASSWORD', env),
    },
    jwtSecreto,
    sesionMinutos: Number(env.SESION_MINUTOS ?? 120),
    webOrigen: (env.WEB_ORIGIN ?? 'http://localhost:5173').split(',').map((s) => s.trim()),
  };
}
