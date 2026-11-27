import { RolNombre } from './auth.models';

export interface Rol {
  idRol: number;
  nombreRol: RolNombre;
  descripcion: string | null;
}

export interface Usuario {
  idUsuario: number;
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  estado: boolean;
  fechaCreacion: string;
  idRol: number;
  nombreRol: RolNombre;
}

export interface UsuarioRequest {
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  estado: boolean;
  idRol: number;
}

export interface Docente {
  idDocente: number;
  idUsuario: number;
  nombre: string;
  apellido: string;
  especialidad: string | null;
  gradoAcademico: string | null;
  telefono: string | null;
}

export interface DocenteRequest {
  idUsuario: number;
  especialidad: string;
  gradoAcademico: string;
  telefono: string;
}

export interface Alumno {
  idAlumno: number;
  idUsuario: number;
  nombre: string;
  apellido: string;
  dniApoderado: string | null;
  telefono: string | null;
  fechaNacimiento: string | null;
}

export interface AlumnoRequest {
  idUsuario: number;
  dniApoderado: string;
  telefono: string;
  fechaNacimiento: string | null;
}

export interface Seccion {
  idSeccion: number;
  nombreSeccion: string;
  periodoAcademico: string | null;
  capacidadMaxima: number;
  estado: boolean;
}

export interface SeccionRequest {
  nombreSeccion: string;
  periodoAcademico: string;
  capacidadMaxima: number;
  estado: boolean;
}

export interface Matricula {
  idMatricula: number;
  idAlumno: number;
  alumnoNombre: string;
  idSeccion: number;
  nombreSeccion: string;
  fechaMatricula: string | null;
  estado: boolean;
}

export interface MatriculaRequest {
  idAlumno: number;
  idSeccion: number;
  fechaMatricula: string | null;
  estado: boolean;
}

export interface Curso {
  idCurso: number;
  idSeccion: number;
  nombreSeccion: string;
  nombre: string;
  descripcion: string | null;
  estado: boolean;
  fechaCreacion: string;
}

export interface CursoRequest {
  idSeccion: number;
  nombre: string;
  descripcion: string;
  estado: boolean;
}

export interface AsignacionCurso {
  idAsignacion: number;
  idDocente: number;
  idCurso: number;
  nombreCurso: string;
  estado: boolean;
  fechaAsignacion: string;
}

export interface AsignacionRequest {
  idDocente: number;
  idCurso: number;
  estado: boolean;
}

export interface NotaCurso {
  idNota: number;
  idCurso: number;
  idAlumno: number;
  nombreEvaluacion: string;
  calificacion: number;
  ponderacion: number;
  fechaRegistro: string;
}

export interface NotaRequest {
  idCurso: number;
  idAlumno: number;
  nombreEvaluacion: string;
  calificacion: number;
  ponderacion: number;
}

export interface NotasConsulta {
  notas: NotaCurso[];
  promedioPonderado: number;
}
