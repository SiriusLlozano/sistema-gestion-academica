import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Seccion, SeccionRequest } from '../models/academic.models';
import { CrudApiService } from './crud-api.service';

@Injectable({ providedIn: 'root' })
export class SeccionService extends CrudApiService<Seccion, SeccionRequest> {
  constructor(http: HttpClient) {
    super(http, 'secciones');
  }
}
