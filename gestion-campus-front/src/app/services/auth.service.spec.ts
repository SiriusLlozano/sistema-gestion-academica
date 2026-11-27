import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthResponse } from '../models/auth.models';
import { AuthService, TOKEN_KEY, USER_KEY } from './auth.service';

describe('AuthService', () => {
  let authService: AuthService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    authService = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.clear();
  });

  it('sends login credentials and persists the returned session', () => {
    const response: AuthResponse = {
      token: 'jwt-token',
      idUsuario: 1,
      nombre: 'Ana',
      apellido: 'Lopez',
      email: 'ana@campus.edu',
      rol: 'ADMIN',
      idPerfil: null
    };

    authService.login({ email: response.email, password: 'secret1' }).subscribe();
    const request = httpTestingController.expectOne('http://localhost:8080/api/auth/login');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: response.email, password: 'secret1' });
    request.flush(response);

    expect(localStorage.getItem(TOKEN_KEY)).toBe(response.token);
    expect(JSON.parse(localStorage.getItem(USER_KEY) ?? 'null')).toEqual(response);
  });

  it('removes all session data when logging out', () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-token');
    localStorage.setItem(USER_KEY, '{"rol":"ADMIN"}');

    authService.logout();

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(USER_KEY)).toBeNull();
  });
});
