import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'usuarios',
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'], title: 'Usuarios' },
    loadComponent: () =>
      import('../pages/usuarios/usuarios.component')
        .then(m => m.UsuariosComponent)
  },
  {
    path: 'academico',
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'], title: 'Gestión académica' },
    loadComponent: () =>
      import('../pages/academico/academico.component')
        .then(m => m.AcademicoComponent)
  }
];