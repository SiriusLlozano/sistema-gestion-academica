export type RolNombre = 'ADMIN' | 'DOCENTE' | 'ALUMNO';

export interface AuthResponse {
  token: string;
  idUsuario: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: RolNombre;
  idPerfil: number | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}
