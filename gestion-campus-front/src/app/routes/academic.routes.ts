import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role.guard';

export const ACADEMIC_ROUTES: Routes = [
  {
    path: 'mis-cursos',
    canActivate: [roleGuard],
    data: {
      roles: ['DOCENTE', 'ALUMNO'],
      title: 'Mis cursos'
    },
    loadComponent: () =>
      import('../pages/mis-cursos/mis-cursos.component')
        .then(m => m.MisCursosComponent)
  },
  {
    path: 'cursos/:idCurso/notas',
    canActivate: [roleGuard],
    data: {
      roles: ['DOCENTE', 'ALUMNO'],
      title: 'Notas del curso'
    },
    loadComponent: () =>
      import('../pages/notas/notas.component')
        .then(m => m.NotasComponent)
  }
];