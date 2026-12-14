import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { puedeGestionar, useSalir, useSesion } from '../sesion';

/** URL del punto de acceso común (PDR-041). Sin valor, el enlace no se muestra. */
export const URL_PORTAL: string = import.meta.env.VITE_PORTAL_URL ?? '';

const clasesNav = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-[44px] items-center rounded-boton px-3 font-semibold ${isActive ? 'bg-superficie-2 text-titulo' : 'hover:bg-superficie-2'}`;

export function Marco() {
  const sesion = useSesion();
  const salir = useSalir();
  const navegar = useNavigate();
  const actor = sesion.data;

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded-boton focus:bg-superficie focus:p-2">
        Saltar al contenido
      </a>
      <header className="border-b border-linea bg-superficie">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          {URL_PORTAL && (
            <a href={URL_PORTAL} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-titulo underline">
              ← Volver al portal CRAI
            </a>
          )}
          <Link to="/" className="mr-auto text-xl font-bold text-titulo">
            Calendarios CRAI
          </Link>
          <nav aria-label="Principal" className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={clasesNav}>
              Buscar atención
            </NavLink>
            {puedeGestionar(actor) && (
              <NavLink to="/panel/servicios" className={clasesNav}>
                Mis servicios
              </NavLink>
            )}
            {actor ? (
              <button
                type="button"
                className="boton"
                disabled={salir.isPending}
                onClick={() => salir.mutate(undefined, { onSuccess: () => navegar('/') })}
              >
                Salir
              </button>
            ) : (
              sesion.isSuccess && (
                <NavLink to="/ingresar" className={clasesNav}>
                  Ingresar
                </NavLink>
              )
            )}
          </nav>
        </div>
        {actor && <p className="mx-auto max-w-6xl px-4 pb-2 text-sm text-tenue">Hola, {actor.nombre}</p>}
      </header>
      <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-linea py-4 text-center text-sm text-tenue">CRAI · Biblioteca UAO</footer>
    </div>
  );
}
