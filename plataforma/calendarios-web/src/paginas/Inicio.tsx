import { useQuery } from '@tanstack/react-query';
import { useId } from 'react';
import { Link, useSearchParams } from 'react-router';
import { type Area, api, type Funcionario, MODALIDADES, type Servicio } from '../api';
import { Cargando, ErrorConReintento, Vacio } from '../componentes/Estado';

/**
 * Buscar atención (030/FR-011, PDR-035): funcionarios por área, servicio o
 * especialidad. Los filtros viven en la URL para compartir la búsqueda.
 */
export function Inicio() {
  const [params, setParams] = useSearchParams();
  const area = params.get('area') ?? '';
  const servicio = params.get('servicio') ?? '';
  const q = params.get('q') ?? '';
  const idArea = useId();
  const idServicio = useId();
  const idQ = useId();

  const areas = useQuery({ queryKey: ['areas'], queryFn: () => api<Area[]>('/calendarios/areas') });
  const servicios = useQuery({ queryKey: ['servicios'], queryFn: () => api<Servicio[]>('/calendarios/servicios') });
  const filtro = new URLSearchParams(Object.entries({ area, servicio, q }).filter(([, v]) => v));
  const funcionarios = useQuery({
    queryKey: ['funcionarios', area, servicio, q],
    queryFn: () => api<Funcionario[]>(`/calendarios/funcionarios?${filtro}`),
  });

  const cambiar = (clave: string, valor: string) => {
    const p = new URLSearchParams(params);
    if (valor) p.set(clave, valor);
    else p.delete(clave);
    setParams(p, { replace: true });
  };

  const conCita = servicios.data?.filter((s) => s.agendable) ?? [];
  const eventos = servicios.data?.filter((s) => !s.agendable) ?? [];

  return (
    <div className="space-y-8">
      <section aria-labelledby="titulo-buscar" className="space-y-4">
        <h1 id="titulo-buscar">Encuentra a quien te puede ayudar</h1>
        <p className="text-tenue">Busca por área, por servicio o por tema, y conoce a las personas del CRAI que te atienden.</p>
        <form role="search" className="grid gap-3 md:grid-cols-3" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor={idArea} className="etiqueta">
              Área
            </label>
            <select id={idArea} className="campo" value={area} onChange={(e) => cambiar('area', e.target.value)}>
              <option value="">Todas las áreas</option>
              {areas.data?.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={idServicio} className="etiqueta">
              Servicio
            </label>
            <select id={idServicio} className="campo" value={servicio} onChange={(e) => cambiar('servicio', e.target.value)}>
              <option value="">Todos los servicios</option>
              {conCita.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={idQ} className="etiqueta">
              Tema o nombre
            </label>
            <input
              id={idQ}
              type="search"
              className="campo"
              placeholder="Por ejemplo, normas APA"
              defaultValue={q}
              onChange={(e) => cambiar('q', e.target.value.trim())}
            />
          </div>
        </form>

        {funcionarios.isPending ? (
          <Cargando texto="Buscando personas…" />
        ) : funcionarios.isError ? (
          <ErrorConReintento error={funcionarios.error} alReintentar={() => funcionarios.refetch()} />
        ) : funcionarios.data.length === 0 ? (
          <Vacio>
            No encontramos personas con esos filtros.{' '}
            <button type="button" className="font-semibold text-titulo underline" onClick={() => setParams({}, { replace: true })}>
              Quitar filtros
            </button>
          </Vacio>
        ) : (
          <>
            <p role="status" aria-live="polite" className="text-sm text-tenue">
              {funcionarios.data.length === 1 ? '1 persona' : `${funcionarios.data.length} personas`}
            </p>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {funcionarios.data.map((f) => (
                <li key={f.slug} className="tarjeta flex flex-col gap-2">
                  <h2>
                    <Link to={`/funcionarios/${f.slug}`} className="text-titulo hover:underline">
                      {f.nombre}
                    </Link>
                  </h2>
                  {f.cargo && <p className="text-sm text-tenue">{f.cargo}</p>}
                  {f.area && <p className="text-sm">{f.area.nombre}</p>}
                  {f.especialidad && <p className="text-sm">{f.especialidad}</p>}
                  {f.servicios.length > 0 && (
                    <ul aria-label={`Servicios de ${f.nombre}`} className="flex flex-wrap gap-1">
                      {f.servicios.map((s) => (
                        <li key={s.slug} className="chip">
                          {s.nombre}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-auto text-sm font-semibold">{f.agenda ? 'Atiende con cita' : 'Sin agenda en línea'}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="titulo-eventos" className="space-y-3">
        <h2 id="titulo-eventos">Eventos programados</h2>
        <p className="text-tenue">Actividades con fecha y hora fijas. No requieren cita.</p>
        {servicios.isPending ? (
          <Cargando />
        ) : servicios.isError ? (
          <ErrorConReintento error={servicios.error} alReintentar={() => servicios.refetch()} />
        ) : eventos.length === 0 ? (
          <Vacio>No hay eventos programados por ahora.</Vacio>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {eventos.map((s) => (
              <li key={s.slug} className="tarjeta">
                <h3 className="font-bold">{s.nombre}</h3>
                {s.linea && <p className="text-sm text-tenue">{s.linea}</p>}
                <p className="text-sm">
                  {MODALIDADES[s.modalidad]} · {s.duracionMin} min
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
