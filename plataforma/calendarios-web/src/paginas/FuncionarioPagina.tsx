import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { api, ErrorApi, type FuncionarioDetalle, MODALIDADES } from '../api';
import { Cargando, ErrorConReintento } from '../componentes/Estado';
import { NoEncontrado } from './NoEncontrado';

/** Perfil público del funcionario con sus servicios (030/FR-011). */
export function FuncionarioPagina() {
  const { slug = '' } = useParams();
  const f = useQuery({ queryKey: ['funcionario', slug], queryFn: () => api<FuncionarioDetalle>(`/calendarios/funcionarios/${slug}`) });

  if (f.isPending) return <Cargando />;
  if (f.isError) {
    if (f.error instanceof ErrorApi && f.error.estado === 404) return <NoEncontrado />;
    return <ErrorConReintento error={f.error} alReintentar={() => f.refetch()} />;
  }
  const d = f.data;
  const iniciales = d.nombre
    .split(/\s+/)
    .filter((p) => /^\p{L}/u.test(p))
    .slice(0, 2)
    .map((p) => p[0])
    .join('');

  return (
    <article className="space-y-6">
      <Link to="/" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-titulo underline">
        ← Volver a la búsqueda
      </Link>
      <header className="flex items-center gap-4">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-superficie-2 text-xl font-bold text-titulo">
          {iniciales}
        </span>
        <div>
          <h1>{d.nombre}</h1>
          {d.cargo && <p className="text-tenue">{d.cargo}</p>}
          {d.area && <p>{d.area.nombre}</p>}
        </div>
      </header>
      {d.especialidad && (
        <p>
          <span className="font-semibold">Temas: </span>
          {d.especialidad}
        </p>
      )}
      {d.presentacion && <p>{d.presentacion}</p>}
      <section aria-labelledby="titulo-servicios" className="space-y-3">
        <h2 id="titulo-servicios">Servicios</h2>
        {d.servicios.length === 0 ? (
          <p className="text-tenue">Esta persona todavía no tiene servicios publicados.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {d.servicios.map((s) => (
              <li key={s.id} className="tarjeta space-y-1">
                <h3 className="font-bold">{s.nombre}</h3>
                {s.descripcion && <p className="text-sm">{s.descripcion}</p>}
                <p className="text-sm text-tenue">
                  {s.agendable ? 'Con cita' : 'Evento programado'} · {MODALIDADES[s.modalidad]} · {s.duracionMin} min
                  {s.ubicacion && ` · ${s.ubicacion}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
