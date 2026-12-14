import type { ReactNode } from 'react';

/** Estados de carga, vacío y error con recuperación (030/FR-009). */
export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <p role="status" aria-live="polite" className="py-6 text-tenue">
      {texto}
    </p>
  );
}

export function Vacio({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="tarjeta text-center text-tenue">
      {children}
    </div>
  );
}

export function ErrorConReintento({ error, alReintentar }: { error: unknown; alReintentar: () => void }) {
  const mensaje = error instanceof Error ? error.message : 'No pudimos cargar la información.';
  return (
    <div role="alert" className="tarjeta flex flex-wrap items-center justify-between gap-3 border-aviso">
      <p>{mensaje}</p>
      <button type="button" className="boton" onClick={alReintentar}>
        Reintentar
      </button>
    </div>
  );
}
