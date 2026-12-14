import * as Dialog from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';

interface Props {
  titulo: string;
  children: ReactNode;
  accion: string;
  ocupado?: boolean;
  alConfirmar: () => void;
  alCerrar: () => void;
}

/** Confirmación accesible: título asociado, foco atrapado y devuelto al cerrar. */
export function Confirmar({ titulo, children, accion, ocupado, alConfirmar, alCerrar }: Props) {
  return (
    <Dialog.Root open onOpenChange={(abierto) => !abierto && alCerrar()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/45" />
        <Dialog.Content className="fixed top-1/2 left-1/2 w-[min(480px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-tarjeta bg-superficie p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-bold">{titulo}</Dialog.Title>
          <Dialog.Description className="my-3">{children}</Dialog.Description>
          <div className="flex flex-wrap justify-end gap-2">
            <Dialog.Close asChild>
              <button type="button" className="boton">
                Cancelar
              </button>
            </Dialog.Close>
            <button type="button" className="boton-principal" disabled={ocupado} onClick={alConfirmar}>
              {accion}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
