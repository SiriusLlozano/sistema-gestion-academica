import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UsuarioRequest } from '../models/academic.models';
import { UsuarioService } from './usuario.service';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UsuarioService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('creates users using the backend request contract', () => {
    const payload: UsuarioRequest = {
      dni: '12345678',
      nombre: 'Ana',
      apellido: 'Lopez',
      email: 'ana@campus.edu',
      password: 'secure-pass',
      estado: true,
      idRol: 1
    };

    service.create(payload).subscribe();
    const request = httpTestingController.expectOne('http://localhost:8080/api/usuarios');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush({
      idUsuario: 7,
      dni: payload.dni,
      nombre: payload.nombre,
      apellido: payload.apellido,
      email: payload.email,
      estado: payload.estado,
      fechaCreacion: '2026-01-01T12:00:00',
      idRol: payload.idRol,
      nombreRol: 'ADMIN'
    });
  });
});
