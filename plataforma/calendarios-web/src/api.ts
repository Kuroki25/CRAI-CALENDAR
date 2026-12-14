/** Cliente HTTP de la API. La sesión viaja en una cookie HttpOnly (ADR-021). */

export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
    readonly cuerpo: unknown,
  ) {
    super(mensaje);
  }
}

function mensajeDe(cuerpo: unknown, estado: number): string {
  const m = (cuerpo as { message?: unknown } | null)?.message;
  if (Array.isArray(m)) return m.join(' ');
  if (typeof m === 'string') return m;
  if (estado >= 500) return 'Algo falló de nuestro lado. Intenta de nuevo en unos minutos.';
  return 'No pudimos completar la acción.';
}

export async function api<T>(ruta: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...resto } = init;
  let r: Response;
  try {
    r = await fetch(`/api${ruta}`, {
      credentials: 'same-origin',
      ...resto,
      headers: { ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}), ...resto.headers },
      body: json !== undefined ? JSON.stringify(json) : resto.body,
    });
  } catch {
    throw new ErrorApi(0, 'No hay conexión. Revisa tu red e intenta de nuevo.', null);
  }
  if (r.status === 204) return undefined as T;
  const cuerpo: unknown = await r.json().catch(() => null);
  if (!r.ok) throw new ErrorApi(r.status, mensajeDe(cuerpo, r.status), cuerpo);
  return cuerpo as T;
}

// ------------------------------------------------------------------ tipos

export interface Area {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string;
}
export interface ServicioResumen {
  nombre: string;
  slug: string;
  agendable: boolean;
}
export interface Funcionario {
  nombre: string;
  slug: string;
  cargo: string;
  especialidad: string;
  presentacion?: string;
  agenda: boolean;
  area: Area | null;
  servicios: ServicioResumen[];
}
export interface Servicio {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string;
  linea: string;
  agendable: boolean;
  duracionMin: number;
  modalidad: 'presencial' | 'virtual' | 'hibrida';
  ubicacion: string;
  area: Area | null;
  funcionario: { nombre: string; slug: string } | null;
}
export interface FuncionarioDetalle extends Omit<Funcionario, 'servicios'> {
  servicios: Servicio[];
}
export interface ServicioGestion extends Servicio {
  funcionarioId: string | null;
  areaId: string | null;
  activo: boolean;
  version: number;
}
export interface Actor {
  usuarioId: string;
  nombre: string;
  correo: string;
  roles: { calendarios?: 'usuario' | 'funcionario' | 'admin' | 'superadmin'; reservas?: string };
}

export const MODALIDADES: Record<Servicio['modalidad'], string> = {
  presencial: 'Presencial',
  virtual: 'Virtual',
  hibrida: 'Híbrida',
};
