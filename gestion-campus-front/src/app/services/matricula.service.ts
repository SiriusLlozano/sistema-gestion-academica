import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Matricula, MatriculaRequest } from '../models/academic.models';
import { CrudApiService } from './crud-api.service';

@Injectable({ providedIn: 'root' })
export class MatriculaService extends CrudApiService<Matricula, MatriculaRequest> {
  constructor(http: HttpClient) {
    super(http, 'matriculas');
  }
}
