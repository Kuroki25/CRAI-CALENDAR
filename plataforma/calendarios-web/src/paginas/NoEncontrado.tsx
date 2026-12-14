import { Link } from 'react-router';

export function NoEncontrado() {
  return (
    <div className="tarjeta space-y-3 text-center">
      <h1>No encontramos esta página</h1>
      <p className="text-tenue">Puede que el enlace haya cambiado o que la información ya no esté publicada.</p>
      <Link to="/" className="boton-principal">
        Ir a buscar atención
      </Link>
    </div>
  );
}
