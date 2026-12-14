import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (clave: string, sal: Buffer, largo: number, o: object) => Promise<Buffer>;
const PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const LARGO = 64;

/**
 * Hash de contraseña con scrypt (biblioteca estándar de Node). Solo lo usa el
 * proveedor local de identidad; con el SSO institucional no se guardan claves.
 */
export async function hashClave(clave: string): Promise<string> {
  const sal = randomBytes(16);
  const h = await scryptAsync(clave.normalize('NFKC'), sal, LARGO, PARAMS);
  return `scrypt$${PARAMS.N}$${sal.toString('base64')}$${h.toString('base64')}`;
}

export async function verificarClave(clave: string, guardado: string | null | undefined): Promise<boolean> {
  if (!guardado) return false;
  const [alg, n, salB64, hB64] = guardado.split('$');
  if (alg !== 'scrypt' || !salB64 || !hB64) return false;
  const esperado = Buffer.from(hB64, 'base64');
  const h = await scryptAsync(clave.normalize('NFKC'), Buffer.from(salB64, 'base64'), esperado.length, {
    ...PARAMS,
    N: Number(n),
  });
  return h.length === esperado.length && timingSafeEqual(h, esperado);
}
