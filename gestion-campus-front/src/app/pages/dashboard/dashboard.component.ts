import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RolNombre } from '../../models/auth.models';

interface NavigationItem {
  label: string;
  path: string;
}

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.authService.getUser();

  get navigationItems(): NavigationItem[] {
    const role = this.user?.rol;
    const items: NavigationItem[] = [{ label: 'Resumen', path: '/dashboard' }];

    if (role === 'ADMIN') {
      items.push(
        { label: 'Usuarios', path: '/dashboard/usuarios' },
        { label: 'Gestión académica', path: '/dashboard/academico' }
      );
    }

    if (role === 'DOCENTE' || role === 'ALUMNO') {
      items.push({ label: 'Mis cursos', path: '/dashboard/mis-cursos' });
    }

    return items;
  }

  get roleLabel(): string {
    const labels: Record<RolNombre, string> = {
      ADMIN: 'Administrador',
      DOCENTE: 'Docente',
      ALUMNO: 'Alumno'
    };
    return this.user ? labels[this.user.rol] : 'Usuario';
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }
}
