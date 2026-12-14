import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate } from 'react-router';
import { api, MODALIDADES, type ServicioGestion } from '../api';
import { Confirmar } from '../componentes/Confirmar';
import { Cargando, ErrorConReintento, Vacio } from '../componentes/Estado';
import { FormServicio } from '../componentes/FormServicio';
import { esAdmin, puedeGestionar, useSesion } from '../sesion';

/**
 * Mis servicios (030/FR-018): el funcionario ve y gestiona los suyos;
 * administración ve y gestiona todos. El servidor comprueba los permisos.
 */
export function PanelServicios() {
  const sesion = useSesion();
  const qc = useQueryClient();
  const [editando, setEditando] = useState<ServicioGestion | 'nuevo' | null>(null);
  const [porBorrar, setPorBorrar] = useState<ServicioGestion | null>(null);
  const lista = useQuery({
    queryKey: ['gestion', 'servicios'],
    queryFn: () => api<ServicioGestion[]>('/calendarios/gestion/servicios'),
    enabled: puedeGestionar(sesion.data),
  });
  const borrar = useMutation({
    mutationFn: (s: ServicioGestion) => api<void>(`/calendarios/gestion/servicios/${s.id}`, { method: 'DELETE' }),
    onSuccess: () => {
      setPorBorrar(null);
      void qc.invalidateQueries({ queryKey: ['gestion', 'servicios'] });
      void qc.invalidateQueries({ queryKey: ['servicios'] });
    },
  });

  if (sesion.isPending) return <Cargando />;
  if (!sesion.data) return <Navigate to="/ingresar" replace />;
  if (!puedeGestionar(sesion.data)) {
    return <Vacio>Tu cuenta no tiene servicios para gestionar en Calendarios CRAI.</Vacio>;
  }
  const admin = esAdmin(sesion.data);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>{admin ? 'Servicios del CRAI' : 'Mis servicios'}</h1>
        <button type="button" className="boton-principal" onClick={() => setEditando('nuevo')}>
          Crear servicio
        </button>
      </div>
      {borrar.isError && (
        <p role="alert" className="tarjeta">
          {borrar.error.message}
        </p>
      )}
      {lista.isPending ? (
        <Cargando />
      ) : lista.isError ? (
        <ErrorConReintento error={lista.error} alReintentar={() => lista.refetch()} />
      ) : lista.data.length === 0 ? (
        <Vacio>Todavía no tienes servicios. Crea el primero para que la comunidad pueda encontrarte.</Vacio>
      ) : (
        <ul className="grid gap-3">
          {lista.data.map((s) => (
            <li key={s.id} className="tarjeta flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h2>{s.nombre}</h2>
                <p className="text-sm text-tenue">
                  {s.agendable ? 'Con cita' : 'Evento programado'} · {MODALIDADES[s.modalidad]} · {s.duracionMin} min
                  {s.area && ` · ${s.area.nombre}`}
                </p>
                {admin && <p className="text-sm">{s.funcionario ? s.funcionario.nombre : 'Sin funcionario asignado'}</p>}
                <p className="text-sm font-semibold">{s.activo ? 'Publicado' : 'Desactivado: no aparece en la consulta pública'}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="boton" onClick={() => setEditando(s)}>
                  Editar
                </button>
                <button
                  type="button"
                  className="boton"
                  onClick={() => {
                    borrar.reset();
                    setPorBorrar(s);
                  }}
                >
                  Borrar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {porBorrar && (
        <Confirmar
          titulo={`¿Borrar «${porBorrar.nombre}»?`}
          accion={borrar.isPending ? 'Borrando…' : 'Borrar servicio'}
          ocupado={borrar.isPending}
          alConfirmar={() => borrar.mutate(porBorrar)}
          alCerrar={() => setPorBorrar(null)}
        >
          El servicio deja de aparecer en la consulta pública. El historial de citas conserva su nombre.
        </Confirmar>
      )}
      {editando && (
        <FormServicio
          servicio={editando === 'nuevo' ? null : editando}
          alCerrar={() => setEditando(null)}
          alGuardar={() => {
            setEditando(null);
            void qc.invalidateQueries({ queryKey: ['gestion', 'servicios'] });
            void qc.invalidateQueries({ queryKey: ['servicios'] });
          }}
        />
      )}
    </div>
  );
}
