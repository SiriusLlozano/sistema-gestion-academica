import { EstadoTextoPipe } from './estado-texto.pipe';

describe('EstadoTextoPipe', () => {
  const pipe = new EstadoTextoPipe();

  it('converts true and one to active', () => {
    expect(pipe.transform(true)).toBe('Activo');
    expect(pipe.transform(1)).toBe('Activo');
  });

  it('converts false and zero to inactive', () => {
    expect(pipe.transform(false)).toBe('Inactivo');
    expect(pipe.transform(0)).toBe('Inactivo');
  });
});
