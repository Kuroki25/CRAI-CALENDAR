import { createBrowserRouter, createMemoryRouter, type RouteObject } from 'react-router';
import { Marco } from './componentes/Marco';
import { FuncionarioPagina } from './paginas/FuncionarioPagina';
import { Inicio } from './paginas/Inicio';
import { NoEncontrado } from './paginas/NoEncontrado';

/**
 * La consulta pública carga primero; ingreso y gestión (formularios y
 * validación) se descargan solo cuando se abren (030/NFR-016).
 */
export const RUTAS: RouteObject[] = [
  {
    path: '/',
    Component: Marco,
    children: [
      { index: true, Component: Inicio },
      { path: 'funcionarios/:slug', Component: FuncionarioPagina },
      { path: 'ingresar', lazy: async () => ({ Component: (await import('./paginas/Ingresar')).Ingresar }) },
      { path: 'panel/servicios', lazy: async () => ({ Component: (await import('./paginas/PanelServicios')).PanelServicios }) },
      { path: '*', Component: NoEncontrado },
    ],
  },
];

export const crearRutas = () => createBrowserRouter(RUTAS);
export const crearRutasDePrueba = (inicio: string) => createMemoryRouter(RUTAS, { initialEntries: [inicio] });
