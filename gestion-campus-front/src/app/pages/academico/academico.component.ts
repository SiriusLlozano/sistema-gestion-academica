import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  Alumno,
  AsignacionCurso,
  Curso,
  Docente,
  Matricula,
  Seccion
} from '../../models/academic.models';
import { AlumnoService } from '../../services/alumno.service';
import { AsignacionService } from '../../services/asignacion.service';
import { CursoService } from '../../services/curso.service';
import { DocenteService } from '../../services/docente.service';
import { MatriculaService } from '../../services/matricula.service';
import { SeccionService } from '../../services/seccion.service';

type AcademicTab = 'secciones' | 'cursos' | 'matriculas' | 'asignaciones';

@Component({
  selector: 'app-academico',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './academico.component.html',
  styleUrl: '../usuarios/admin-pages.css'
})
export class AcademicoComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly seccionService = inject(SeccionService);
  private readonly cursoService = inject(CursoService);
  private readonly matriculaService = inject(MatriculaService);
  private readonly asignacionService = inject(AsignacionService);
  private readonly alumnoService = inject(AlumnoService);
  private readonly docenteService = inject(DocenteService);

  readonly activeTab = signal<AcademicTab>('secciones');
  readonly secciones = signal<Seccion[]>([]);
  readonly cursos = signal<Curso[]>([]);
  readonly matriculas = signal<Matricula[]>([]);
  readonly asignaciones = signal<AsignacionCurso[]>([]);
  readonly alumnos = signal<Alumno[]>([]);
  readonly docentes = signal<Docente[]>([]);
  readonly alumnoQuery = signal('');
  readonly alumnoOptionsOpen = signal(false);
  readonly searchTerm = signal('');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal('');
  readonly notice = signal('');
  readonly editingId = signal<number | null>(null);

  readonly filteredSecciones = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    return this.secciones().filter((item) =>
      `${item.nombreSeccion} ${item.periodoAcademico ?? ''}`.toLocaleLowerCase().includes(query)
    );
  });
  readonly filteredCursos = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    return this.cursos().filter((item) =>
      `${item.nombre} ${item.nombreSeccion}`.toLocaleLowerCase().includes(query)
    );
  });
  readonly filteredMatriculas = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    return this.matriculas().filter((item) =>
      `${item.alumnoNombre} ${item.nombreSeccion}`.toLocaleLowerCase().includes(query)
    );
  });
  readonly filteredAlumnos = computed(() => {
    const query = this.alumnoQuery().trim().toLocaleLowerCase();
    if (!query) {
      return [];
    }

    return this.alumnos()
      .filter((alumno) =>
        `${alumno.nombre} ${alumno.apellido} ${alumno.idAlumno} ${alumno.idUsuario}`
          .toLocaleLowerCase()
          .includes(query)
      )
      .slice(0, 8);
  });
  readonly filteredAsignaciones = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    return this.asignaciones().filter((item) => {
      const teacher = this.docentes().find((person) => person.idDocente === item.idDocente);
      return `${teacher?.nombre ?? ''} ${teacher?.apellido ?? ''} ${item.nombreCurso}`
        .toLocaleLowerCase()
        .includes(query);
    });
  });

  readonly seccionForm = this.formBuilder.nonNullable.group({
    nombreSeccion: ['', [Validators.required, Validators.maxLength(50)]],
    periodoAcademico: ['', Validators.maxLength(20)],
    capacidadMaxima: [1, [Validators.required, Validators.min(1)]],
    estado: [true, Validators.required]
  });

  readonly cursoForm = this.formBuilder.nonNullable.group({
    idSeccion: [0, [Validators.required, Validators.min(1)]],
    nombre: ['', [Validators.required, Validators.maxLength(150)]],
    descripcion: [''],
    estado: [true, Validators.required]
  });

  readonly matriculaForm = this.formBuilder.nonNullable.group({
    idAlumno: [0, [Validators.required, Validators.min(1)]],
    idSeccion: [0, [Validators.required, Validators.min(1)]],
    fechaMatricula: [''],
    estado: [true, Validators.required]
  });

  readonly asignacionForm = this.formBuilder.nonNullable.group({
    idDocente: [0, [Validators.required, Validators.min(1)]],
    idCurso: [0, [Validators.required, Validators.min(1)]],
    estado: [true, Validators.required]
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({
      secciones: this.seccionService.list(),
      cursos: this.cursoService.list(),
      matriculas: this.matriculaService.list(),
      asignaciones: this.asignacionService.list(),
      alumnos: this.alumnoService.list(),
      docentes: this.docenteService.list()
    }).subscribe({
      next: (data) => {
        this.secciones.set(data.secciones);
        this.cursos.set(data.cursos);
        this.matriculas.set(data.matriculas);
        this.asignaciones.set(data.asignaciones);
        this.alumnos.set(data.alumnos);
        this.docentes.set(data.docentes);
      },
      error: (error: unknown) => this.errorMessage.set(this.describeError(error)),
      complete: () => this.loading.set(false)
    });
  }

  setTab(tab: AcademicTab): void {
    this.activeTab.set(tab);
    this.searchTerm.set('');
    this.cancelEdit();
    this.notice.set('');
  }

  search(value: string): void {
    this.searchTerm.set(value);
  }

  onSearchInput(event: Event): void {
    this.search((event.target as HTMLInputElement).value);
  }

  docenteName(idDocente: number): string {
    const teacher = this.docentes().find((item) => item.idDocente === idDocente);
    return teacher ? `${teacher.nombre} ${teacher.apellido}` : `Docente #${idDocente}`;
  }

  editSeccion(item: Seccion): void {
    this.editingId.set(item.idSeccion);
    this.seccionForm.reset({
      nombreSeccion: item.nombreSeccion,
      periodoAcademico: item.periodoAcademico ?? '',
      capacidadMaxima: item.capacidadMaxima,
      estado: item.estado
    });
  }

  editCurso(item: Curso): void {
    this.editingId.set(item.idCurso);
    this.cursoForm.reset({
      idSeccion: item.idSeccion,
      nombre: item.nombre,
      descripcion: item.descripcion ?? '',
      estado: item.estado
    });
  }

  editMatricula(item: Matricula): void {
    this.editingId.set(item.idMatricula);
    const alumno = this.alumnos().find((person) => person.idAlumno === item.idAlumno);
    this.alumnoQuery.set(alumno ? `${alumno.nombre} ${alumno.apellido}` : '');
    this.alumnoOptionsOpen.set(false);
    this.matriculaForm.reset({
      idAlumno: item.idAlumno,
      idSeccion: item.idSeccion,
      fechaMatricula: item.fechaMatricula ?? '',
      estado: item.estado
    });
  }

  editAsignacion(item: AsignacionCurso): void {
    this.editingId.set(item.idAsignacion);
    this.asignacionForm.reset({
      idDocente: item.idDocente,
      idCurso: item.idCurso,
      estado: item.estado
    });
  }

  saveSeccion(): void {
    if (this.seccionForm.invalid) {
      this.seccionForm.markAllAsTouched();
      return;
    }

    const id = this.editingId();
    this.saving.set(true);
    const operation = id
      ? this.seccionService.update(id, this.seccionForm.getRawValue())
      : this.seccionService.create(this.seccionForm.getRawValue());
    operation.subscribe({
      next: () => this.finishSave(id ? 'Sección actualizada.' : 'Sección creada.'),
      error: (error: unknown) => this.failSave(error),
      complete: () => this.saving.set(false)
    });
  }

  saveCurso(): void {
    if (this.cursoForm.invalid) {
      this.cursoForm.markAllAsTouched();
      return;
    }

    const id = this.editingId();
    this.saving.set(true);
    const operation = id
      ? this.cursoService.update(id, this.cursoForm.getRawValue())
      : this.cursoService.create(this.cursoForm.getRawValue());
    operation.subscribe({
      next: () => this.finishSave(id ? 'Curso actualizado.' : 'Curso creado.'),
      error: (error: unknown) => this.failSave(error),
      complete: () => this.saving.set(false)
    });
  }

  saveMatricula(): void {
    if (this.matriculaForm.invalid) {
      this.matriculaForm.markAllAsTouched();
      return;
    }

    const values = this.matriculaForm.getRawValue();
    const payload = {
      ...values,
      fechaMatricula: values.fechaMatricula || null
    };
    const id = this.editingId();
    this.saving.set(true);
    const operation = id
      ? this.matriculaService.update(id, payload)
      : this.matriculaService.create(payload);
    operation.subscribe({
      next: () => this.finishSave(id ? 'Matrícula actualizada.' : 'Matrícula creada.'),
      error: (error: unknown) => this.failSave(error),
      complete: () => this.saving.set(false)
    });
  }

  onAlumnoSearchInput(event: Event): void {
    this.alumnoQuery.set((event.target as HTMLInputElement).value);
    this.alumnoOptionsOpen.set(true);
    this.matriculaForm.controls.idAlumno.setValue(0);
  }

  selectAlumno(alumno: Alumno): void {
    this.matriculaForm.controls.idAlumno.setValue(alumno.idAlumno);
    this.matriculaForm.controls.idAlumno.markAsTouched();
    this.alumnoQuery.set(`${alumno.nombre} ${alumno.apellido}`);
    this.alumnoOptionsOpen.set(false);
  }

  closeAlumnoOptions(event: FocusEvent): void {
    const container = event.currentTarget as HTMLElement;
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !container.contains(nextTarget)) {
      this.alumnoOptionsOpen.set(false);
    }
  }

  saveAsignacion(): void {
    if (this.asignacionForm.invalid) {
      this.asignacionForm.markAllAsTouched();
      return;
    }

    const id = this.editingId();
    this.saving.set(true);
    const operation = id
      ? this.asignacionService.update(id, this.asignacionForm.getRawValue())
      : this.asignacionService.create(this.asignacionForm.getRawValue());
    operation.subscribe({
      next: () => this.finishSave(id ? 'Asignación actualizada.' : 'Asignación creada.'),
      error: (error: unknown) => this.failSave(error),
      complete: () => this.saving.set(false)
    });
  }

  remove(id: number, label: string): void {
    if (!confirm(`¿Eliminar ${label}?`)) {
      return;
    }

    this.errorMessage.set('');
    const operation = {
      secciones: () => this.seccionService.remove(id),
      cursos: () => this.cursoService.remove(id),
      matriculas: () => this.matriculaService.remove(id),
      asignaciones: () => this.asignacionService.remove(id)
    }[this.activeTab()]();
    operation.subscribe({
      next: () => {
        this.notice.set('Registro eliminado.');
        this.load();
      },
      error: (error: unknown) => this.errorMessage.set(this.describeError(error))
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.alumnoQuery.set('');
    this.alumnoOptionsOpen.set(false);
    this.seccionForm.reset({ nombreSeccion: '', periodoAcademico: '', capacidadMaxima: 1, estado: true });
    this.cursoForm.reset({ idSeccion: 0, nombre: '', descripcion: '', estado: true });
    this.matriculaForm.reset({ idAlumno: 0, idSeccion: 0, fechaMatricula: '', estado: true });
    this.asignacionForm.reset({ idDocente: 0, idCurso: 0, estado: true });
  }

  private finishSave(message: string): void {
    this.notice.set(message);
    this.errorMessage.set('');
    this.cancelEdit();
    this.load();
  }

  private failSave(error: unknown): void {
    this.errorMessage.set(this.describeError(error));
    this.saving.set(false);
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
      return `No se pudieron cargar o guardar los datos (HTTP ${error.status}).`;
    }
    return 'Ocurrió un error inesperado.';
  }
}
