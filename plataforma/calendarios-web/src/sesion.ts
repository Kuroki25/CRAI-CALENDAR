import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type Actor, api } from './api';

/** Sesión actual; `null` si no hay. */
export function useSesion() {
  return useQuery({
    queryKey: ['sesion'],
    // La API responde 204 (sin cuerpo) cuando no hay sesión.
    queryFn: async (): Promise<Actor | null> => (await api<Actor | undefined>('/sesion')) ?? null,
    staleTime: 60_000,
  });
}

export function useIngresar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: { correo: string; clave: string }) => api<Actor>('/sesion', { method: 'POST', json: datos }),
    onSuccess: (actor) => qc.setQueryData(['sesion'], actor),
  });
}

export function useSalir() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>('/sesion', { method: 'DELETE' }),
    onSuccess: () => {
      qc.setQueryData(['sesion'], null);
      qc.removeQueries({ queryKey: ['gestion'] });
    },
  });
}

export const puedeGestionar = (a: Actor | null | undefined) =>
  a?.roles.calendarios === 'funcionario' || a?.roles.calendarios === 'admin' || a?.roles.calendarios === 'superadmin';

export const esAdmin = (a: Actor | null | undefined) => a?.roles.calendarios === 'admin' || a?.roles.calendarios === 'superadmin';
