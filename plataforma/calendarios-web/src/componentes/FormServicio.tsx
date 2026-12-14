import { zodResolver } from '@hookform/resolvers/zod';
import * as Dialog from '@radix-ui/react-dialog';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { type Area, api, ErrorApi, MODALIDADES, type ServicioGestion } from '../api';

/** Mismas reglas que el servidor (dto.ts); el servidor siempre vuelve a validar. */
export const esquemaServicio = z.object({
  nombre: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres.').max(160, 'Usa máximo 160 caracteres.'),
  descripcion: z.string().max(4000, 'Usa máximo 4.000 caracteres.'),
  areaId: z.string(),
  agendable: z.enum(['si', 'no']),
  duracionMin: z.coerce
    .number<string>({ error: 'Escribe la duración en minutos.' })
    .int('Escribe minutos enteros.')
    .min(5, 'La duración mínima es de 5 minutos.')
    .max(480, 'La duración máxima es de 480 minutos.'),
  modalidad: z.enum(['presencial', 'virtual', 'hibrida']),
  ubicacion: z.string().max(200, 'Usa máximo 200 caracteres.'),
  activo: z.boolean(),
});
type Entrada = z.input<typeof esquemaServicio>;
type Datos = z.output<typeof esquemaServicio>;

interface Props {
  servicio: ServicioGestion | null;
  alCerrar: () => void;
  alGuardar: () => void;
}

export function FormServicio({ servicio, alCerrar, alGuardar }: Props) {
  const [base, setBase] = useState(servicio);
  const [conflicto, setConflicto] = useState<string | null>(null);
  const areas = useQuery({ queryKey: ['areas'], queryFn: () => api<Area[]>('/calendarios/areas') });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Entrada, unknown, Datos>({
    resolver: zodResolver(esquemaServicio),
    defaultValues: valoresDe(servicio),
  });

  const guardar = useMutation({
    mutationFn: (d: Datos) => {
      const cuerpo = {
        nombre: d.nombre,
        descripcion: d.descripcion,
        areaId: d.areaId || null,
        agendable: d.agendable === 'si',
        duracionMin: d.duracionMin,
        modalidad: d.modalidad,
        ubicacion: d.ubicacion,
      };
      return base
        ? api<ServicioGestion>(`/calendarios/gestion/servicios/${base.id}`, {
            method: 'PATCH',
            json: { ...cuerpo, activo: d.activo, version: base.version },
          })
        : api<ServicioGestion>('/calendarios/gestion/servicios', { method: 'POST', json: cuerpo });
    },
    onSuccess: alGuardar,
    onError: (e) => {
      // 030/FR-010: se muestra lo que guardó la otra persona; lo escrito no se pierde en silencio.
      if (e instanceof ErrorApi && e.estado === 409) {
        const actual = (e.cuerpo as { actual?: ServicioGestion }).actual;
        if (actual) {
          setBase(actual);
          setConflicto(e.message);
          reset(valoresDe(actual), { keepDirtyValues: true });
        }
      }
    },
  });

  const titulo = servicio ? `Editar «${servicio.nombre}»` : 'Crear servicio';
  const error = (campo: keyof Entrada) =>
    errors[campo] && (
      <p id={`${campo}-error`} className="mt-1 text-sm text-titulo">
        {errors[campo]?.message}
      </p>
    );
  const descrito = (campo: keyof Entrada) => ({
    'aria-invalid': !!errors[campo],
    'aria-describedby': errors[campo] ? `${campo}-error` : undefined,
  });

  return (
    <Dialog.Root open onOpenChange={(abierto) => !abierto && alCerrar()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/45" />
        <Dialog.Content className="fixed top-1/2 left-1/2 max-h-[90dvh] w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-tarjeta bg-superficie p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-bold">{titulo}</Dialog.Title>
          <Dialog.Description className="mb-4 text-sm text-tenue">
            Los campos con * son obligatorios.
          </Dialog.Description>
          <form noValidate onSubmit={handleSubmit((d) => guardar.mutate(d))} className="space-y-4">
            {conflicto && (
              <p role="alert" className="rounded-boton bg-superficie-2 p-3">
                {conflicto} Conservamos lo que escribiste; el resto muestra la versión guardada.
              </p>
            )}
            {guardar.isError && !conflicto && (
              <p role="alert" className="rounded-boton bg-superficie-2 p-3">
                {guardar.error.message}
              </p>
            )}
            <div>
              <label htmlFor="nombre" className="etiqueta">
                Nombre del servicio *
              </label>
              <input id="nombre" className="campo" {...descrito('nombre')} {...register('nombre')} />
              {error('nombre')}
            </div>
            <div>
              <label htmlFor="descripcion" className="etiqueta">
                Descripción
              </label>
              <textarea id="descripcion" rows={3} className="campo" {...descrito('descripcion')} {...register('descripcion')} />
              {error('descripcion')}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="areaId" className="etiqueta">
                  Área
                </label>
                <select id="areaId" className="campo" {...register('areaId')}>
                  <option value="">Sin área</option>
                  {areas.data?.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="agendable" className="etiqueta">
                  Tipo *
                </label>
                <select id="agendable" className="campo" {...register('agendable')}>
                  <option value="si">Cita con funcionario</option>
                  <option value="no">Evento programado</option>
                </select>
              </div>
              <div>
                <label htmlFor="duracionMin" className="etiqueta">
                  Duración en minutos *
                </label>
                <input id="duracionMin" type="number" inputMode="numeric" min={5} max={480} className="campo" {...descrito('duracionMin')} {...register('duracionMin')} />
                {error('duracionMin')}
              </div>
              <div>
                <label htmlFor="modalidad" className="etiqueta">
                  Modalidad *
                </label>
                <select id="modalidad" className="campo" {...register('modalidad')}>
                  {Object.entries(MODALIDADES).map(([v, t]) => (
                    <option key={v} value={v}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="ubicacion" className="etiqueta">
                Lugar o enlace
              </label>
              <input id="ubicacion" className="campo" {...descrito('ubicacion')} {...register('ubicacion')} />
              {error('ubicacion')}
            </div>
            {servicio && (
              <label className="flex min-h-[44px] items-center gap-2">
                <input type="checkbox" className="size-5" {...register('activo')} />
                Publicado en la consulta pública
              </label>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Dialog.Close asChild>
                <button type="button" className="boton">
                  Cancelar
                </button>
              </Dialog.Close>
              <button type="submit" className="boton-principal" disabled={guardar.isPending}>
                {guardar.isPending ? 'Guardando…' : servicio ? 'Guardar cambios' : 'Crear servicio'}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function valoresDe(s: ServicioGestion | null): Entrada {
  return {
    nombre: s?.nombre ?? '',
    descripcion: s?.descripcion ?? '',
    areaId: s?.areaId ?? '',
    agendable: s && !s.agendable ? 'no' : 'si',
    duracionMin: String(s?.duracionMin ?? 30),
    modalidad: s?.modalidad ?? 'presencial',
    ubicacion: s?.ubicacion ?? '',
    activo: s?.activo ?? true,
  };
}
