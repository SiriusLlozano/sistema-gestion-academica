import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

export function preserveHttpError<T>(request: Observable<T>): Observable<T> {
  return request.pipe(
    catchError((error: HttpErrorResponse) => throwError(() => error))
  );
}
