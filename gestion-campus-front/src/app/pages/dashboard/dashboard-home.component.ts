import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  template: `
    <section class="welcome-card">
      <p class="eyebrow">TU CAMPUS EN UN SOLO LUGAR</p>
      <h1>Bienvenido{{ firstName ? ', ' + firstName : '' }}</h1>
      <p>Desde aquí podrás consultar la información académica de tu cuenta.</p>
    </section>
    <section class="summary-grid" aria-label="Resumen de la cuenta">
      <article class="summary-card">
        <span class="summary-icon">01</span>
        <div>
          <p>Perfil de acceso</p>
          <strong>{{ roleLabel }}</strong>
        </div>
      </article>
      <article class="summary-card">
        <span class="summary-icon">02</span>
        <div>
          <p>Correo institucional</p>
          <strong>{{ email }}</strong>
        </div>
      </article>
    </section>
  `,
  styles: [`
    .welcome-card {
      padding: clamp(24px, 5vw, 42px);
      border-radius: 16px;
      background: linear-gradient(120deg, #173c67, #286e9d);
      color: #fff;
    }
    .eyebrow {
      margin: 0 0 11px;
      color: #b6d6ee;
      font-size: .68rem;
      font-weight: 800;
      letter-spacing: .13em;
    }
    h1 { margin: 0; font-size: clamp(1.7rem, 3vw, 2.3rem); letter-spacing: -.04em; }
    .welcome-card > p:last-child { margin: 12px 0 0; color: #d7e8f5; line-height: 1.6; }
    .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-top: 20px; }
    .summary-card { display: flex; align-items: center; gap: 14px; padding: 20px; border: 1px solid #e3eaf1; border-radius: 12px; background: #fff; }
    .summary-icon { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 11px; background: #eaf3fa; color: #286e9d; font-size: .75rem; font-weight: 800; }
    .summary-card p { margin: 0 0 5px; color: #778799; font-size: .78rem; }
    .summary-card strong { color: #20364e; font-size: .9rem; overflow-wrap: anywhere; }
  `]
})
export class DashboardHomeComponent {
  private readonly authService = inject(AuthService);
  private readonly user = this.authService.getUser();

  readonly firstName = this.user?.nombre ?? '';
  readonly email = this.user?.email ?? '';
  readonly roleLabel = {
    ADMIN: 'Administrador',
    DOCENTE: 'Docente',
    ALUMNO: 'Alumno'
  }[this.user?.rol ?? 'ALUMNO'];
}
