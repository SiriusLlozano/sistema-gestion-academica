import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AlumnoService } from '../../services/alumno.service';
import { AsignacionService } from '../../services/asignacion.service';
import { CursoService } from '../../services/curso.service';
import { DocenteService } from '../../services/docente.service';
import { MatriculaService } from '../../services/matricula.service';
import { SeccionService } from '../../services/seccion.service';
import { AcademicoComponent } from './academico.component';

describe('AcademicoComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AcademicoComponent],
      providers: [
        { provide: AlumnoService, useValue: { list: () => of([]) } },
        { provide: AsignacionService, useValue: { list: () => of([]) } },
        { provide: CursoService, useValue: { list: () => of([]) } },
        { provide: DocenteService, useValue: { list: () => of([]) } },
        { provide: MatriculaService, useValue: { list: () => of([]) } },
        { provide: SeccionService, useValue: { list: () => of([]) } }
      ]
    });
  });

  it('filters students and stores the chosen student ID in the enrollment form', () => {
    const fixture = TestBed.createComponent(AcademicoComponent);
    const component = fixture.componentInstance;
    component.alumnos.set([
      {
        idAlumno: 12,
        idUsuario: 22,
        nombre: 'Maria',
        apellido: 'Lopez',
        dniApoderado: null,
        telefono: null,
        fechaNacimiento: null
      },
      {
        idAlumno: 13,
        idUsuario: 23,
        nombre: 'Luis',
        apellido: 'Perez',
        dniApoderado: null,
        telefono: null,
        fechaNacimiento: null
      }
    ]);
    component.setTab('matriculas');
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      '#matricula-alumno-search'
    ) as HTMLInputElement;
    input.value = 'Maria';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll(
      '.student-suggestion'
    ) as NodeListOf<HTMLButtonElement>;
    expect(options.length).toBe(1);
    expect(options[0].textContent).toContain('Maria Lopez');

    options[0].click();
    fixture.detectChanges();

    expect(component.matriculaForm.controls.idAlumno.value).toBe(12);
    expect(input.value).toBe('Maria Lopez');
  });
});
