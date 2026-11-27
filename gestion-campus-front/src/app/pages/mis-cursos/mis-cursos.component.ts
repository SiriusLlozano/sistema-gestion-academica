import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AlumnoService } from '../../services/alumno.service';
import { AuthService } from '../../services/auth.service';
import { DocenteService } from '../../services/docente.service';
import { Curso } from '../../models/academic.models';

@Component({
  selector: 'app-mis-cursos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">PORTAL ACADÉMICO</p>
        <h1>Mis cursos</h1>
        <p class="subtitle">{{ isTeacher ? 'Cursos que tienes asignados.' : 'Cursos de tus secciones matriculadas.' }}</p>
      </div>
      <span class="count-badge">{{ filteredCourses().length }} cursos</span>
    </section>

    @if (errorMessage()) {
      <p class="alert error" role="alert">{{ errorMessage() }}</p>
    }

    <section class="course-toolbar">
      <label class="sr-only" for="course-search">Buscar cursos</label>
      <input id="course-search" type="search" placeholder="Buscar por curso o sección..." (input)="search($event)" />
    </section>

    <section class="course-grid" aria-label="Listado de cursos">
      @for (course of filteredCourses(); track course.idCurso) {
        <article class="course-card">
          <div class="course-icon" aria-hidden="true">{{ course.nombre.slice(0, 1).toUpperCase() }}</div>
          <div class="course-detail">
            <span class="course-section">{{ course.nombreSeccion }}</span>
            <h2>{{ course.nombre }}</h2>
            <p>{{ course.descripcion || 'Sin descripción disponible.' }}</p>
          </div>
          <button type="button" class="open-course" (click)="openCourse(course.idCurso)">
            {{ isTeacher ? 'Ver alumnos y notas' : 'Consultar mis notas' }}
            <span aria-hidden="true">→</span>
          </button>
        </article>
      } @empty {
        <div class="empty-state">
          <span class="empty-icon">—</span>
          <h2>{{ loading() ? 'Cargando cursos...' : 'No encontramos cursos' }}</h2>
          @if (!loading()) { <p>Los cursos activos aparecerán aquí cuando estén asignados a tu perfil.</p> }
        </div>
      }
    </section>
  `,
  styles: [`
    :host { display: block; }
    .page-heading { display: flex; justify-content: space-between; align-items: center; gap: 18px; margin-bottom: 20px; }
    .eyebrow { margin: 0 0 7px; color: #507397; font-size: .66rem; font-weight: 800; letter-spacing: .13em; }
    h1 { margin: 0 0 5px; color: #1b2e43; font-size: clamp(1.7rem, 3vw, 2rem); letter-spacing: -.035em; }
    .subtitle { margin: 0; color: #718195; font-size: .9rem; }
    .count-badge { padding: 6px 10px; border-radius: 20px; background: #eaf3fa; color: #285d84; font-size: .75rem; font-weight: 700; white-space: nowrap; }
    .alert { padding: 11px 14px; border-radius: 8px; background: #fff1ef; color: #a92c24; font-size: .85rem; }
    .course-toolbar { margin-bottom: 17px; }
    .course-toolbar input { width: min(100%, 360px); min-height: 42px; padding: 0 12px; border: 1px solid #d6e0e9; border-radius: 8px; background: #fff; font: inherit; }
    .course-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr)); gap: 15px; }
    .course-card { display: flex; min-height: 215px; flex-direction: column; padding: 20px; border: 1px solid #e3eaf1; border-radius: 13px; background: #fff; transition: box-shadow 150ms ease, transform 150ms ease; }
    .course-card:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(27, 47, 74, .08); }
    .course-icon { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 11px; background: #eaf3fa; color: #286e9d; font-weight: 800; }
    .course-detail { margin-top: 16px; }
    .course-section { color: #62809a; font-size: .7rem; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; }
    .course-detail h2 { margin: 5px 0; color: #20364e; font-size: 1.08rem; }
    .course-detail p { margin: 0; color: #7d8b99; font-size: .82rem; line-height: 1.5; }
    .open-course { display: flex; justify-content: space-between; align-items: center; width: 100%; margin-top: auto; padding: 13px 0 0; border: 0; background: transparent; color: #24679a; cursor: pointer; font: inherit; font-size: .8rem; font-weight: 700; text-align: left; }
    .empty-state { grid-column: 1 / -1; padding: 48px 20px; border: 1px dashed #d4dee8; border-radius: 12px; color: #718195; text-align: center; }
    .empty-state h2 { margin: 9px 0 4px; color: #30475f; font-size: 1rem; }
    .empty-state p { margin: 0; font-size: .83rem; }
    .empty-icon { color: #91a2b3; font-size: 1.6rem; }
    .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
    @media (max-width: 580px) { .page-heading { align-items: flex-start; } }
  `]
})
export class MisCursosComponent {
  private readonly authService = inject(AuthService);
  private readonly docenteService = inject(DocenteService);
  private readonly alumnoService = inject(AlumnoService);
  private readonly router = inject(Router);

  private readonly user = this.authService.getUser();
  readonly isTeacher = this.user?.rol === 'DOCENTE';
  readonly courses = signal<Curso[]>([]);
  readonly searchTerm = signal('');
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly filteredCourses = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    return this.courses().filter((course) =>
      `${course.nombre} ${course.nombreSeccion} ${course.descripcion ?? ''}`
        .toLocaleLowerCase()
        .includes(query)
    );
  });

  constructor() {
    const profileId = this.user?.idPerfil;
    if (profileId === null || profileId === undefined) {
      this.errorMessage.set('Tu usuario todavía no tiene un perfil académico asociado.');
      this.loading.set(false);
      return;
    }

    const request = this.isTeacher
      ? this.docenteService.getCursos(profileId)
      : this.alumnoService.getCursos(profileId);

    request.subscribe({
      next: (courses) => this.courses.set(courses),
      error: (error: unknown) => {
        this.errorMessage.set(this.describeError(error));
        this.loading.set(false);
      },
      complete: () => this.loading.set(false)
    });
  }

  search(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  openCourse(idCurso: number): void {
    void this.router.navigate(['/dashboard/cursos', idCurso, 'notas']);
  }

  private describeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = (error.error as { message?: unknown } | null)?.message;
      if (typeof message === 'string') {
        return message;
      }
      return error.status === 0
        ? 'No se pudo conectar con el backend.'
        : `No se pudieron cargar los cursos (HTTP ${error.status}).`;
    }
    return 'Ocurrió un error inesperado al cargar los cursos.';
  }
}
