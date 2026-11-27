import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Alumno, AlumnoRequest, Curso } from '../models/academic.models';
import { CrudApiService } from './crud-api.service';
import { API_URL } from './api.config';
import { preserveHttpError } from './api-error';

@Injectable({ providedIn: 'root' })
export class AlumnoService extends CrudApiService<Alumno, AlumnoRequest> {
  constructor(http: HttpClient) {
    super(http, 'alumnos');
  }

  getCursos(idAlumno: number): Observable<Curso[]> {
    return preserveHttpError(this.http.get<Curso[]>(`${API_URL}/alumnos/${idAlumno}/cursos`));
  }
}
