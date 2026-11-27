import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Alumno, Curso, CursoRequest } from '../models/academic.models';
import { CrudApiService } from './crud-api.service';
import { API_URL } from './api.config';
import { preserveHttpError } from './api-error';

@Injectable({ providedIn: 'root' })
export class CursoService extends CrudApiService<Curso, CursoRequest> {
  constructor(http: HttpClient) {
    super(http, 'cursos');
  }

  getAlumnos(idCurso: number): Observable<Alumno[]> {
    return preserveHttpError(this.http.get<Alumno[]>(`${API_URL}/cursos/${idCurso}/alumnos`));
  }
}
