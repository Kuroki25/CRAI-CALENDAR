import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router';
import { z } from 'zod';
import { puedeGestionar, useIngresar, useSesion } from '../sesion';

const esquema = z.object({
  correo: z.email('Escribe un correo válido.'),
  clave: z.string().min(1, 'Escribe tu contraseña.'),
});
type Datos = z.infer<typeof esquema>;

/**
 * Ingreso con el proveedor local de identidad. Cuando la Dirección de
 * Tecnología defina el SSO institucional (Q-007), esta pantalla lo usará.
 */
export function Ingresar() {
  const sesion = useSesion();
  const ingresar = useIngresar();
  const navegar = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Datos>({ resolver: zodResolver(esquema) });

  if (sesion.data) return <Navigate to={puedeGestionar(sesion.data) ? '/panel/servicios' : '/'} replace />;

  const enviar = handleSubmit((d) =>
    ingresar.mutate(d, { onSuccess: (a) => navegar(puedeGestionar(a) ? '/panel/servicios' : '/', { replace: true }) }),
  );

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1>Ingresar</h1>
      <form noValidate onSubmit={enviar} className="tarjeta space-y-4">
        {ingresar.isError && (
          <p role="alert" className="rounded-boton bg-superficie-2 p-3">
            {ingresar.error.message}
          </p>
        )}
        <div>
          <label htmlFor="correo" className="etiqueta">
            Correo institucional
          </label>
          <input
            id="correo"
            type="email"
            autoComplete="username"
            className="campo"
            aria-invalid={!!errors.correo}
            aria-describedby={errors.correo ? 'correo-error' : undefined}
            {...register('correo')}
          />
          {errors.correo && (
            <p id="correo-error" className="mt-1 text-sm text-titulo">
              {errors.correo.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="clave" className="etiqueta">
            Contraseña
          </label>
          <input
            id="clave"
            type="password"
            autoComplete="current-password"
            className="campo"
            aria-invalid={!!errors.clave}
            aria-describedby={errors.clave ? 'clave-error' : undefined}
            {...register('clave')}
          />
          {errors.clave && (
            <p id="clave-error" className="mt-1 text-sm text-titulo">
              {errors.clave.message}
            </p>
          )}
        </div>
        <button type="submit" className="boton-principal w-full" disabled={ingresar.isPending}>
          {ingresar.isPending ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </div>
  );
}
