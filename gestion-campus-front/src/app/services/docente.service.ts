import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Curso, Docente, DocenteRequest } from '../models/academic.models';
import { CrudApiService } from './crud-api.service';
import { API_URL } from './api.config';
import { preserveHttpError } from './api-error';

@Injectable({ providedIn: 'root' })
export class DocenteService extends CrudApiService<Docente, DocenteRequest> {
  constructor(http: HttpClient) {
    super(http, 'docentes');
  }

  getCursos(idDocente: number): Observable<Curso[]> {
    return preserveHttpError(this.http.get<Curso[]>(`${API_URL}/docentes/${idDocente}/cursos`));
  }
}
