import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AsignacionCurso, AsignacionRequest } from '../models/academic.models';
import { CrudApiService } from './crud-api.service';

@Injectable({ providedIn: 'root' })
export class AsignacionService extends CrudApiService<AsignacionCurso, AsignacionRequest> {
  constructor(http: HttpClient) {
    super(http, 'asignaciones');
  }
}
