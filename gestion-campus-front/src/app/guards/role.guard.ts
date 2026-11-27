import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { RolNombre } from '../models/auth.models';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const rawRoles: unknown = route.data['roles'];
  const allowedRoles = Array.isArray(rawRoles)
    ? rawRoles.filter((role: unknown): role is RolNombre => role === 'ADMIN' || role === 'DOCENTE' || role === 'ALUMNO')
    : [];
  const currentRole = authService.getRole();

  return currentRole && allowedRoles.includes(currentRole)
    ? true
    : router.createUrlTree(['/dashboard']);
};
