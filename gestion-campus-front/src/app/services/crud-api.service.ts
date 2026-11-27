import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api.config';
import { preserveHttpError } from './api-error';

export abstract class CrudApiService<T, Request> {
  protected constructor(
    protected readonly http: HttpClient,
    private readonly resource: string
  ) {}

  list(): Observable<T[]> {
    return preserveHttpError(this.http.get<T[]>(`${API_URL}/${this.resource}`));
  }

  get(id: number): Observable<T> {
    return preserveHttpError(this.http.get<T>(`${API_URL}/${this.resource}/${id}`));
  }

  create(payload: Request): Observable<T> {
    return preserveHttpError(this.http.post<T>(`${API_URL}/${this.resource}`, payload));
  }

  update(id: number, payload: Request): Observable<T> {
    return preserveHttpError(this.http.put<T>(`${API_URL}/${this.resource}/${id}`, payload));
  }

  remove(id: number): Observable<void> {
    return preserveHttpError(this.http.delete<void>(`${API_URL}/${this.resource}/${id}`));
  }
}
