import { describe, expect, it } from 'vitest';
import { funcionarioAsignable, PermisoDenegado, puedeGestionarServicio } from './politica.js';

const A = 'func-a';
const B = 'func-b';

describe('puedeGestionarServicio (030/FR-018)', () => {
  it('el funcionario gestiona su propio servicio', () => {
    expect(puedeGestionarServicio({ rol: 'funcionario', funcionarioId: A }, { funcionarioId: A })).toBe(true);
  });
  it('el funcionario no gestiona el servicio de otro', () => {
    expect(puedeGestionarServicio({ rol: 'funcionario', funcionarioId: A }, { funcionarioId: B })).toBe(false);
  });
  it('el funcionario no gestiona servicios sin funcionario', () => {
    expect(puedeGestionarServicio({ rol: 'funcionario', funcionarioId: A }, { funcionarioId: null })).toBe(false);
  });
  it('un funcionario sin ficha no gestiona nada', () => {
    expect(puedeGestionarServicio({ rol: 'funcionario', funcionarioId: null }, { funcionarioId: null })).toBe(false);
  });
  it('administración y superadministración gestionan todos', () => {
    expect(puedeGestionarServicio({ rol: 'admin', funcionarioId: null }, { funcionarioId: B })).toBe(true);
    expect(puedeGestionarServicio({ rol: 'superadmin', funcionarioId: null }, { funcionarioId: null })).toBe(true);
  });
  it('un usuario o alguien sin rol no gestiona', () => {
    expect(puedeGestionarServicio({ rol: 'usuario', funcionarioId: null }, { funcionarioId: A })).toBe(false);
    expect(puedeGestionarServicio({ rol: undefined, funcionarioId: A }, { funcionarioId: A })).toBe(false);
  });
});

describe('funcionarioAsignable', () => {
  it('el funcionario crea servicios propios aunque no lo indique', () => {
    expect(funcionarioAsignable({ rol: 'funcionario', funcionarioId: A }, undefined)).toBe(A);
  });
  it('el funcionario no puede crear servicios para otro', () => {
    expect(() => funcionarioAsignable({ rol: 'funcionario', funcionarioId: A }, B)).toThrow(PermisoDenegado);
  });
  it('administración asigna a quien indique o a nadie', () => {
    expect(funcionarioAsignable({ rol: 'admin', funcionarioId: null }, B)).toBe(B);
    expect(funcionarioAsignable({ rol: 'admin', funcionarioId: null }, null)).toBeNull();
  });
});
