import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { esquemaServicio } from '../componentes/FormServicio';
import { crearRutasDePrueba } from '../rutas';

/** Respuestas simuladas de la API (datos ficticios). */
const AREAS = [{ id: 'a1', nombre: 'Servicios para la Investigación', slug: 'servicios-para-la-investigacion', descripcion: '' }];
const FUNCIONARIOS = [
  {
    nombre: 'Ana Prueba (demo)',
    slug: 'ana-prueba-demo',
    cargo: 'Bibliotecóloga (demo)',
    especialidad: 'Normas APA',
    agenda: true,
    area: AREAS[0],
    servicios: [{ nombre: 'Asesoría de Trabajo de Grado', slug: 'asesoria-de-trabajo-de-grado', agendable: true }],
  },
];
const SERVICIOS = [
  { id: 's1', nombre: 'Asesoría de Trabajo de Grado', slug: 'asesoria-de-trabajo-de-grado', descripcion: '', linea: '', agendable: true, duracionMin: 60, modalidad: 'presencial', ubicacion: '', area: AREAS[0], funcionario: null },
  { id: 's2', nombre: 'Cine Foro', slug: 'cine-foro', descripcion: '', linea: 'Break Cultural', agendable: false, duracionMin: 120, modalidad: 'presencial', ubicacion: '', area: null, funcionario: null },
];

function simularApi(rutas: Record<string, { estado?: number; cuerpo: unknown }>) {
  const llamadas: string[] = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (entrada) => {
    const url = String(entrada);
    llamadas.push(url);
    const clave = Object.keys(rutas).find((k) => url.startsWith(k));
    const r = clave ? rutas[clave] : { estado: 404, cuerpo: { message: 'No existe' } };
    if (r.estado === 204) return new Response(null, { status: 204 });
    return new Response(JSON.stringify(r.cuerpo), { status: r.estado ?? 200, headers: { 'Content-Type': 'application/json' } });
  });
  return llamadas;
}

function montar(inicio: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <RouterProvider router={crearRutasDePrueba(inicio)} />
    </QueryClientProvider>,
  );
}

const BASE = {
  '/api/sesion': { estado: 204, cuerpo: null },
  '/api/calendarios/areas': { cuerpo: AREAS },
  '/api/calendarios/servicios': { cuerpo: SERVICIOS },
};

describe('Buscar atención', () => {
  it('muestra funcionarios y separa los eventos programados', async () => {
    simularApi({ ...BASE, '/api/calendarios/funcionarios': { cuerpo: FUNCIONARIOS } });
    montar('/');
    expect(await screen.findByRole('link', { name: 'Ana Prueba (demo)' })).toBeInTheDocument();
    expect(screen.getByText('1 persona')).toBeInTheDocument();
    const eventos = screen.getByRole('region', { name: 'Eventos programados' });
    expect(within(eventos).getByText('Cine Foro')).toBeInTheDocument();
    // El servicio de evento no se ofrece como filtro de cita.
    const filtro = screen.getByLabelText('Servicio');
    expect(within(filtro).queryByText('Cine Foro')).toBeNull();
  });

  it('envía el área elegida a la API y la deja en la URL', async () => {
    const llamadas = simularApi({ ...BASE, '/api/calendarios/funcionarios': { cuerpo: FUNCIONARIOS } });
    montar('/');
    await screen.findByRole('link', { name: 'Ana Prueba (demo)' });
    await userEvent.selectOptions(screen.getByLabelText('Área'), 'servicios-para-la-investigacion');
    expect(llamadas.some((u) => u.includes('/api/calendarios/funcionarios?area=servicios-para-la-investigacion'))).toBe(true);
  });

  it('ofrece quitar los filtros cuando no hay resultados', async () => {
    simularApi({ ...BASE, '/api/calendarios/funcionarios': { cuerpo: [] } });
    montar('/?q=nadie');
    expect(await screen.findByText(/No encontramos personas/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Quitar filtros' })).toBeInTheDocument();
  });

  it('ante un error permite reintentar (FR-009)', async () => {
    simularApi({ ...BASE, '/api/calendarios/funcionarios': { estado: 500, cuerpo: {} } });
    montar('/');
    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});

describe('Panel', () => {
  it('sin sesión lleva a ingresar', async () => {
    simularApi(BASE);
    montar('/panel/servicios');
    expect(await screen.findByRole('heading', { name: 'Ingresar' })).toBeInTheDocument();
  });
});

describe('esquemaServicio (mismas reglas que el servidor)', () => {
  const valido = { nombre: 'Asesoría', descripcion: '', areaId: '', agendable: 'si', duracionMin: '30', modalidad: 'presencial', ubicacion: '', activo: true };
  it('acepta un servicio válido', () => {
    expect(esquemaServicio.safeParse(valido).success).toBe(true);
  });
  it('rechaza nombre corto y duración fuera de rango con mensajes en español', () => {
    const r = esquemaServicio.safeParse({ ...valido, nombre: 'AB', duracionMin: '2' });
    expect(r.success).toBe(false);
    const mensajes = r.error!.issues.map((i) => i.message);
    expect(mensajes).toContain('El nombre debe tener al menos 3 caracteres.');
    expect(mensajes).toContain('La duración mínima es de 5 minutos.');
  });
});
