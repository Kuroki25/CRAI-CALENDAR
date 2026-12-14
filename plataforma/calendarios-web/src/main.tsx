import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { ErrorApi } from './api';
import { crearRutas } from './rutas';
import './estilos.css';

const consultas = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // No se reintenta lo que no cambiará con otro intento (sesión, permisos, no encontrado).
      retry: (n, e) => !(e instanceof ErrorApi && e.estado >= 400 && e.estado < 500) && n < 2,
    },
  },
});

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <QueryClientProvider client={consultas}>
      <RouterProvider router={crearRutas()} />
    </QueryClientProvider>
  </StrictMode>,
);
