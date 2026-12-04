import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { AuthResponse } from '../../models/auth.models';
import { NotasComponent } from './notas.component';

describe('NotasComponent', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    const user: AuthResponse = {
      token: 'test-token',
      idUsuario: 2,
      nombre: 'Docente',
      apellido: 'Prueba',
      email: 'docente@campus.edu',
      rol: 'DOCENTE',
      idPerfil: 5
    };
    localStorage.setItem('gestion-campus.token', user.token);
    localStorage.setItem('gestion-campus.user', JSON.stringify(user));

    TestBed.configureTestingModule({
      imports: [NotasComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: (name: string) => name === 'idCurso' ? '8' : null } } }
        }
      ]
    });
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.clear();
  });

  it('prevents a fourth evaluation and calculates the weighted total', () => {
    const fixture = TestBed.createComponent(NotasComponent);
    const component = fixture.componentInstance;

    httpTestingController.expectOne('http://localhost:8080/api/cursos/8/alumnos').flush([
      {
        idAlumno: 4,
        idUsuario: 10,
        nombre: 'Lucia',
        apellido: 'Perez',
        dniApoderado: null,
        telefono: null,
        fechaNacimiento: null
      }
    ]);
    httpTestingController.expectOne('http://localhost:8080/api/notas/curso/8/alumno/4').flush({
      notas: [
        { idNota: 1, idCurso: 8, idAlumno: 4, nombreEvaluacion: 'Práctica 1', calificacion: 15, ponderacion: 0.4, fechaRegistro: '2026-01-01T10:00:00' },
        { idNota: 2, idCurso: 8, idAlumno: 4, nombreEvaluacion: 'Práctica 2', calificacion: 12, ponderacion: 0.3, fechaRegistro: '2026-01-02T10:00:00' },
        { idNota: 3, idCurso: 8, idAlumno: 4, nombreEvaluacion: 'Examen', calificacion: 17, ponderacion: 0.3, fechaRegistro: '2026-01-03T10:00:00' }
      ],
      promedioPonderado: 14.7
    });

    expect(component.weightedAverage()).toBeCloseTo(14.7);
    component.form.setValue({
      nombreEvaluacion: 'Evaluación extra',
      calificacion: 19,
      ponderacion: 20
    });
    component.save();

    httpTestingController.expectNone({
      method: 'POST',
      url: 'http://localhost:8080/api/notas'
    });
    expect(component.errorMessage()).toContain('no puede tener más de 3');
  });

  it('shows remaining evaluation weight and sends entered percentages as fractions', () => {
    const fixture = TestBed.createComponent(NotasComponent);
    const component = fixture.componentInstance;
    httpTestingController.expectOne('http://localhost:8080/api/cursos/8/alumnos').flush([
      {
        idAlumno: 4,
        idUsuario: 10,
        nombre: 'Lucia',
        apellido: 'Perez',
        dniApoderado: null,
        telefono: null,
        fechaNacimiento: null
      }
    ]);

    const savedNotes = [
      { idNota: 1, idCurso: 8, idAlumno: 4, nombreEvaluacion: 'Práctica 1', calificacion: 15, ponderacion: 0.3, fechaRegistro: '2026-01-01T10:00:00' },
      { idNota: 2, idCurso: 8, idAlumno: 4, nombreEvaluacion: 'Práctica 2', calificacion: 12, ponderacion: 0.3, fechaRegistro: '2026-01-02T10:00:00' }
    ];
    httpTestingController.expectOne(
      'http://localhost:8080/api/notas/curso/8/alumno/4'
    ).flush({ notas: savedNotes, promedioPonderado: 8.1 });
    fixture.detectChanges();

    expect(component.assignedWeight()).toBe(60);
    expect(component.remainingWeight()).toBe(40);
    expect(component.remainingEvaluations()).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Queda 1 evaluación');
    expect(fixture.nativeElement.textContent).toContain('40% pendiente');

    component.form.setValue({
      nombreEvaluacion: 'Práctica 3',
      calificacion: 18,
      ponderacion: 30
    });
    component.save();
    expect(component.errorMessage()).toContain('deben sumar 100%');
    httpTestingController.expectNone({
      method: 'POST',
      url: 'http://localhost:8080/api/notas'
    });

    component.form.setValue({
      nombreEvaluacion: 'Práctica 3',
      calificacion: 18,
      ponderacion: 40
    });
    component.save();

    const createRequest = httpTestingController.expectOne({
      method: 'POST',
      url: 'http://localhost:8080/api/notas'
    });
    expect(createRequest.request.body.ponderacion).toBe(0.4);
    createRequest.flush({
      idNota: 3,
      idCurso: 8,
      idAlumno: 4,
      nombreEvaluacion: 'Práctica 3',
      calificacion: 18,
      ponderacion: 0.4,
      fechaRegistro: '2026-01-03T10:00:00'
    });
    httpTestingController.expectOne(
      'http://localhost:8080/api/notas/curso/8/alumno/4'
    ).flush({ notas: [...savedNotes, {
      idNota: 3,
      idCurso: 8,
      idAlumno: 4,
      nombreEvaluacion: 'Práctica 3',
      calificacion: 18,
      ponderacion: 0.4,
      fechaRegistro: '2026-01-03T10:00:00'
    }], promedioPonderado: 15.3 });
  });

  it('filters the course roster and loads notes for the selected student', () => {
    const fixture = TestBed.createComponent(NotasComponent);
    const component = fixture.componentInstance;
    httpTestingController.expectOne('http://localhost:8080/api/cursos/8/alumnos').flush([
      {
        idAlumno: 4,
        idUsuario: 10,
        nombre: 'Lucia',
        apellido: 'Perez',
        dniApoderado: null,
        telefono: null,
        fechaNacimiento: null
      },
      {
        idAlumno: 7,
        idUsuario: 11,
        nombre: 'Ana',
        apellido: 'Garcia',
        dniApoderado: null,
        telefono: null,
        fechaNacimiento: null
      }
    ]);
    httpTestingController.expectOne(
      'http://localhost:8080/api/notas/curso/8/alumno/4'
    ).flush({ notas: [], promedioPonderado: 0 });
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      '#student-search'
    ) as HTMLInputElement;
    input.value = 'Ana';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll(
      '.student-suggestion'
    ) as NodeListOf<HTMLButtonElement>;
    expect(options.length).toBe(1);
    expect(options[0].textContent).toContain('Ana Garcia');

    options[0].click();
    fixture.detectChanges();
    expect(component.selectedAlumnoId()).toBe(7);
    httpTestingController.expectOne(
      'http://localhost:8080/api/notas/curso/8/alumno/7'
    ).flush({ notas: [], promedioPonderado: 0 });
  });
});
