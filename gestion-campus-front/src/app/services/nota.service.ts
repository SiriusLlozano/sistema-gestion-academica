import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { NotaCurso, NotaRequest, NotasConsulta } from '../models/academic.models';
import { API_URL } from './api.config';
import { preserveHttpError } from './api-error';

@Injectable({ providedIn: 'root' })
export class NotaService {
  constructor(private readonly http: HttpClient) {}

  list(): Observable<NotaCurso[]> {
    return preserveHttpError(this.http.get<NotaCurso[]>(`${API_URL}/notas`));
  }

  get(id: number): Observable<NotaCurso> {
    return preserveHttpError(this.http.get<NotaCurso>(`${API_URL}/notas/${id}`));
  }

  consultar(idCurso: number, idAlumno: number): Observable<NotasConsulta> {
    return preserveHttpError(
      this.http.get<NotasConsulta>(`${API_URL}/notas/curso/${idCurso}/alumno/${idAlumno}`)
    );
  }

  create(payload: NotaRequest): Observable<NotaCurso> {
    return preserveHttpError(this.http.post<NotaCurso>(`${API_URL}/notas`, payload));
  }

  update(id: number, payload: NotaRequest): Observable<NotaCurso> {
    return preserveHttpError(this.http.put<NotaCurso>(`${API_URL}/notas/${id}`, payload));
  }

  remove(id: number): Observable<void> {
    return preserveHttpError(this.http.delete<void>(`${API_URL}/notas/${id}`));
  }
}
