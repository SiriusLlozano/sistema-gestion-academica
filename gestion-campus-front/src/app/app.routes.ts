import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { loginGuard } from './guards/login.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [loginGuard],
    loadComponent: () => import('./pages/login/login.component').then((module) => module.LoginComponent)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard.component').then((module) => module.DashboardComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./pages/dashboard/dashboard-home.component').then((module) => module.DashboardHomeComponent)
      },
      {
        path: 'usuarios',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'], title: 'Usuarios' },
        loadComponent: () => import('./pages/usuarios/usuarios.component').then((module) => module.UsuariosComponent)
      },
      {
        path: 'academico',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'], title: 'Gestión académica' },
        loadComponent: () => import('./pages/academico/academico.component').then((module) => module.AcademicoComponent)
      },
      {
        path: 'mis-cursos',
        canActivate: [roleGuard],
        data: { roles: ['DOCENTE', 'ALUMNO'], title: 'Mis cursos' },
        loadComponent: () => import('./pages/mis-cursos/mis-cursos.component').then((module) => module.MisCursosComponent)
      },
      {
        path: 'cursos/:idCurso/notas',
        canActivate: [roleGuard],
        data: { roles: ['DOCENTE', 'ALUMNO'], title: 'Notas del curso' },
        loadComponent: () => import('./pages/notas/notas.component').then((module) => module.NotasComponent)
      }
    ]
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' }
];
