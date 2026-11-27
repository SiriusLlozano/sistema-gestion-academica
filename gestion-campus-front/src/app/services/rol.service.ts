import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Rol } from '../models/academic.models';
import { CrudApiService } from './crud-api.service';

@Injectable({ providedIn: 'root' })
export class RolService extends CrudApiService<Rol, Pick<Rol, 'nombreRol' | 'descripcion'>> {
  constructor(http: HttpClient) {
    super(http, 'roles');
  }
}
