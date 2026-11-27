import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Alumno, NotaCurso } from '../../models/academic.models';
import { NotaColorDirective } from '../../shared/nota-color.directive';
import { AlumnoService } from '../../services/alumno.service';
import { AuthService } from '../../services/auth.service';
import { CursoService } from '../../services/curso.service';
import { NotaService } from '../../services/nota.service';

@Component({
  selector: 'app-notas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule, RouterLink, NotaColorDirective],
  template: `
    <a class="back-link" routerLink="/dashboard/mis-cursos">← Volver a mis cursos</a>
    <section class="page-heading">
      <div>
        <p class="eyebrow">EVALUACIÓN ACADÉMICA</p>
        <h1>Notas del curso</h1>
        <p class="subtitle">Curso #{{ idCurso }} · {{ isTeacher ? 'gestión docente' : 'consulta personal' }}</p>
      </div>
      <div class="average-card">
        <span>Promedio ponderado</span>
        <strong>{{ weightedAverage() | number:'1.0-2' }}</strong>
        <small>Σ (calificación × ponderación)</small>
      </div>
    </section>

    @if (errorMessage()) { <p class="alert error" role="alert">{{ errorMessage() }}</p> }
    @if (notice()) { <p class="alert success" role="status">{{ notice() }}</p> }

    @if (isTeacher) {
      <section class="panel student-picker">
        <label for="student">Alumno</label>
        <select id="student" [value]="selectedAlumnoId() ?? ''" (change)="selectStudent($event)">
          <option value="" disabled>Selecciona un alumno de este curso</option>
          @for (student of students(); track student.idAlumno) {
            <option [value]="student.idAlumno">{{ student.nombre }} {{ student.apellido }} · {{ student.idAlumno }}</option>
          }
        </select>
      </section>
    }

    @if (isTeacher && selectedAlumnoId() !== null) {
      <section class="panel editor">
        <div class="section-title">
          <div>
            <h2>{{ editingId() ? 'Editar evaluación' : 'Registrar evaluación' }}</h2>
            <p>Máximo 3 evaluaciones por alumno y curso.</p>
          </div>
          <span class="limit-badge">{{ notes().length }}/3 evaluaciones</span>
        </div>

        <form [formGroup]="form" (ngSubmit)="save()" novalidate>
          <div class="form-grid">
            <label class="field">
              <span>Nombre de evaluación</span>
              <input formControlName="nombreEvaluacion" maxlength="100" placeholder="Ej. Práctica 1" />
              @if (form.controls.nombreEvaluacion.invalid && form.controls.nombreEvaluacion.touched) {
                <small class="field-error">El nombre es obligatorio (máximo 100 caracteres).</small>
              }
            </label>
            <label class="field">
              <span>Calificación</span>
              <input type="number" formControlName="calificacion" min="0" max="999.99" step="0.01" />
              @if (form.controls.calificacion.invalid && form.controls.calificacion.touched) {
                <small class="field-error">Ingresa una calificación entre 0 y 999.99.</small>
              }
            </label>
            <label class="field">
              <span>Ponderación</span>
              <input type="number" formControlName="ponderacion" min="0" max="999.99" step="0.01" />
              @if (form.controls.ponderacion.invalid && form.controls.ponderacion.touched) {
                <small class="field-error">La ponderación debe estar entre 0 y 999.99.</small>
              }
            </label>
          </div>
          <div class="form-actions">
            <button class="button primary" type="submit" [disabled]="form.invalid || saving() || (!editingId() && notes().length >= 3)">
              {{ saving() ? 'Guardando...' : editingId() ? 'Guardar cambios' : 'Agregar nota' }}
            </button>
            @if (editingId()) { <button class="button secondary" type="button" (click)="cancelEdit()">Cancelar</button> }
            @if (!editingId() && notes().length >= 3) { <span class="limit-message">Ya se registraron las 3 evaluaciones permitidas.</span> }
          </div>
        </form>
      </section>
    }

    <section class="panel notes-panel">
      <div class="section-title">
        <div><h2>{{ isTeacher ? 'Evaluaciones del alumno' : 'Mis evaluaciones' }}</h2><p>{{ selectedStudentName() || 'Calificaciones registradas para este curso.' }}</p></div>
        <span class="count-badge">{{ notes().length }} registros</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Evaluación</th><th>Calificación</th><th>Ponderación</th><th>Fecha de registro</th>@if (isTeacher) { <th>Acciones</th> }</tr></thead>
          <tbody>
            @for (note of notes(); track note.idNota) {
              <tr>
                <td><strong>{{ note.nombreEvaluacion }}</strong></td>
                <td><span class="grade" [appNotaColor]="note.calificacion">{{ note.calificacion | number:'1.0-2' }}</span></td>
                <td>{{ note.ponderacion | number:'1.0-2' }}</td>
                <td>{{ note.fechaRegistro | date:'mediumDate' }}</td>
                @if (isTeacher) {
                  <td class="actions">
                    <button class="text-button" type="button" (click)="edit(note)">Editar</button>
                    <button class="text-button danger-text" type="button" (click)="remove(note)">Eliminar</button>
                  </td>
                }
              </tr>
            } @empty {
              <tr><td class="empty-cell" [attr.colspan]="isTeacher ? 5 : 4">{{ loading() ? 'Cargando notas...' : selectedAlumnoId() === null ? 'Selecciona un alumno para consultar sus evaluaciones.' : 'Todavía no hay evaluaciones registradas.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .back-link { display: inline-block; margin-bottom: 18px; color: #24679a; font-size: .82rem; font-weight: 700; text-decoration: none; }
    .back-link:hover { text-decoration: underline; }
    .page-heading { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 20px; }
    .eyebrow { margin: 0 0 7px; color: #507397; font-size: .66rem; font-weight: 800; letter-spacing: .13em; }
    h1 { margin: 0 0 5px; color: #1b2e43; font-size: clamp(1.7rem, 3vw, 2rem); letter-spacing: -.035em; }
    .subtitle { margin: 0; color: #718195; font-size: .9rem; }
    .average-card { display: grid; gap: 4px; min-width: 180px; padding: 14px 18px; border: 1px solid #d8e8f4; border-radius: 11px; background: #f0f7fc; text-align: right; }
    .average-card span { color: #54718b; font-size: .72rem; font-weight: 700; }
    .average-card strong { color: #1b5685; font-size: 1.65rem; line-height: 1.15; }
    .average-card small { color: #7890a5; font-size: .64rem; }
    .alert { margin-bottom: 15px; padding: 11px 14px; border-radius: 8px; font-size: .84rem; }
    .alert.error { background: #fff1ef; color: #a92c24; }
    .alert.success { background: #e8f5ee; color: #176843; }
    .panel { margin-bottom: 17px; padding: 21px; border: 1px solid #e3eaf1; border-radius: 12px; background: #fff; }
    .student-picker { display: flex; align-items: center; gap: 14px; }
    .student-picker label { color: #364c63; font-size: .82rem; font-weight: 700; }
    .student-picker select { width: min(100%, 420px); min-height: 41px; padding: 0 10px; border: 1px solid #d6e0e9; border-radius: 7px; background: #fff; color: #20364e; font: inherit; }
    .section-title { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-bottom: 16px; }
    .section-title h2 { margin: 0 0 4px; color: #20364e; font-size: 1rem; }
    .section-title p { margin: 0; color: #8391a0; font-size: .78rem; }
    .limit-badge, .count-badge { padding: 6px 10px; border-radius: 20px; background: #eaf3fa; color: #285d84; font-size: .73rem; font-weight: 700; white-space: nowrap; }
    .form-grid { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 14px; }
    .field { display: grid; align-content: start; gap: 6px; color: #364c63; font-size: .8rem; font-weight: 700; }
    .field input { width: 100%; min-height: 41px; padding: 0 10px; border: 1px solid #d6e0e9; border-radius: 7px; color: #20364e; font: inherit; }
    .field-error { color: #b83227; font-size: .72rem; font-weight: 500; }
    .form-actions { display: flex; align-items: center; gap: 10px; margin-top: 16px; }
    .button { min-height: 39px; padding: 0 14px; border: 0; border-radius: 7px; cursor: pointer; font: inherit; font-size: .82rem; font-weight: 700; }
    .button:disabled { cursor: not-allowed; opacity: .55; }
    .primary { background: #1d5688; color: #fff; }
    .secondary { border: 1px solid #d6e0e9; background: #fff; color: #445a70; }
    .limit-message { color: #8a6431; font-size: .76rem; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; text-align: left; white-space: nowrap; }
    th { padding: 11px 12px; border-bottom: 1px solid #e8edf2; color: #7a8998; font-size: .68rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; }
    td { padding: 13px 12px; border-bottom: 1px solid #edf1f5; color: #506174; font-size: .82rem; }
    td strong { color: #263b52; }
    .grade { font-weight: 700; }
    .actions { display: flex; gap: 9px; }
    .text-button { padding: 3px 0; border: 0; background: none; color: #24679a; cursor: pointer; font: inherit; font-size: .78rem; font-weight: 700; }
    .danger-text { color: #b83227; }
    .empty-cell { height: 72px; color: #8593a1; text-align: center; }
    @media (max-width: 760px) { .page-heading { align-items: flex-start; flex-direction: column; } .average-card { width: 100%; text-align: left; } .form-grid { grid-template-columns: 1fr; } }
    @media (max-width: 540px) { .student-picker { align-items: flex-start; flex-direction: column; } .panel { padding: 16px; } .section-title { align-items: flex-start; flex-direction: column; } }
  `]
})
export class NotasComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly alumnoService = inject(AlumnoService);
  private readonly cursoService = inject(CursoService);
  private readonly notaService = inject(NotaService);

  private readonly user = this.authService.getUser();
  readonly idCurso = Number(this.route.snapshot.paramMap.get('idCurso'));
  readonly isTeacher = this.user?.rol === 'DOCENTE';
  readonly students = signal<Alumno[]>([]);
  readonly selectedAlumnoId = signal<number | null>(null);
  readonly notes = signal<NotaCurso[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly notice = signal('');
  readonly selectedStudentName = computed(() => {
    const student = this.students().find((item) => item.idAlumno === this.selectedAlumnoId());
    return student ? `${student.nombre} ${student.apellido}` : '';
  });
  readonly weightedAverage = computed(() =>
    this.notes().reduce((sum, note) => sum + note.calificacion * note.ponderacion, 0)
  );

  readonly form = this.formBuilder.nonNullable.group({
    nombreEvaluacion: ['', [Validators.required, Validators.maxLength(100)]],
    calificacion: [0, [Validators.required, Validators.min(0), Validators.max(999.99)]],
    ponderacion: [0, [Validators.required, Validators.min(0), Validators.max(999.99)]]
  });

  constructor() {
    if (!Number.isInteger(this.idCurso) || this.idCurso < 1) {
      this.errorMessage.set('El identificador del curso no es válido.');
      return;
    }

    if (this.isTeacher) {
      this.loadStudents();
    } else {
      const profileId = this.user?.idPerfil;
      if (profileId === null || profileId === undefined) {
        this.errorMessage.set('Tu usuario todavía no tiene un perfil de alumno asociado.');
        return;
      }
      this.selectedAlumnoId.set(profileId);
      this.loadNotes(profileId);
    }
  }

  selectStudent(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    const selectedId = Number.isInteger(value) && value > 0 ? value : null;
    this.selectedAlumnoId.set(selectedId);
    this.notes.set([]);
    this.cancelEdit();
    if (selectedId !== null) {
      this.loadNotes(selectedId);
    }
  }

  edit(note: NotaCurso): void {
    this.editingId.set(note.idNota);
    this.form.reset({
      nombreEvaluacion: note.nombreEvaluacion,
      calificacion: note.calificacion,
      ponderacion: note.ponderacion
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ nombreEvaluacion: '', calificacion: 0, ponderacion: 0 });
  }

  save(): void {
    this.errorMessage.set('');
    this.notice.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const idAlumno = this.selectedAlumnoId();
    if (idAlumno === null) {
      this.errorMessage.set('Selecciona un alumno antes de registrar la nota.');
      return;
    }
    if (!this.editingId() && this.notes().length >= 3) {
      this.errorMessage.set('Un alumno no puede tener más de 3 notas en este curso.');
      return;
    }

    const payload = { ...this.form.getRawValue(), idCurso: this.idCurso, idAlumno };
    const id = this.editingId();
    this.saving.set(true);
    const request = id
      ? this.notaService.update(id, payload)
      : this.notaService.create(payload);
    request.subscribe({
      next: () => {
        this.notice.set(id ? 'Evaluación actualizada.' : 'Evaluación registrada.');
        this.cancelEdit();
        this.loadNotes(idAlumno);
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.describeError(error));
        this.saving.set(false);
      },
      complete: () => this.saving.set(false)
    });
  }

  remove(note: NotaCurso): void {
    if (!confirm(`¿Eliminar la evaluación "${note.nombreEvaluacion}"?`)) {
      return;
    }

    const idAlumno = this.selectedAlumnoId();
    if (idAlumno === null) {
      return;
    }
    this.notaService.remove(note.idNota).subscribe({
      next: () => {
        this.notice.set('Evaluación eliminada.');
        this.loadNotes(idAlumno);
      },
      error: (error: unknown) => this.errorMessage.set(this.describeError(error))
    });
  }

  private loadStudents(): void {
    this.loading.set(true);
    this.cursoService.getAlumnos(this.idCurso).subscribe({
      next: (students) => {
        this.students.set(students);
        if (students.length > 0) {
          this.selectedAlumnoId.set(students[0].idAlumno);
          this.loadNotes(students[0].idAlumno);
        } else {
          this.loading.set(false);
        }
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.describeError(error));
        this.loading.set(false);
      },
    });
  }

  private loadNotes(idAlumno: number): void {
    this.loading.set(true);
    this.notaService.consultar(this.idCurso, idAlumno).subscribe({
      next: (result) => this.notes.set(result.notas),
      error: (error: unknown) => {
        this.errorMessage.set(this.describeError(error));
        this.loading.set(false);
      },
      complete: () => this.loading.set(false)
    });
  }

  private describeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = (error.error as { message?: unknown } | null)?.message;
      if (typeof message === 'string') {
        return message;
      }
      if (error.status === 0) {
        return 'No se pudo conectar con el backend.';
      }
      return `No se pudo completar la operación (HTTP ${error.status}).`;
    }
    return 'Ocurrió un error inesperado.';
  }
}
