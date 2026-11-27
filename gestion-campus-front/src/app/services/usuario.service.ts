import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Usuario, UsuarioRequest } from '../models/academic.models';
import { CrudApiService } from './crud-api.service';

@Injectable({ providedIn: 'root' })
export class UsuarioService extends CrudApiService<Usuario, UsuarioRequest> {
  constructor(http: HttpClient) {
    super(http, 'usuarios');
  }
}
