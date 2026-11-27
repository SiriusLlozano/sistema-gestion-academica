package org.example.gestion_campus.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;
import org.example.gestion_campus.dto.ApiDtos.NotaRequest;
import org.example.gestion_campus.exception.BusinessRuleException;
import org.example.gestion_campus.model.Alumno;
import org.example.gestion_campus.model.Curso;
import org.example.gestion_campus.repository.AlumnoRepository;
import org.example.gestion_campus.repository.AsignacionCursoRepository;
import org.example.gestion_campus.repository.CursoRepository;
import org.example.gestion_campus.repository.DocenteRepository;
import org.example.gestion_campus.repository.MatriculaRepository;
import org.example.gestion_campus.repository.NotaCursoRepository;
import org.example.gestion_campus.security.AppUserPrincipal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AcademicServiceTest {

    @Mock
    private AlumnoRepository alumnoRepository;

    @Mock
    private AsignacionCursoRepository asignacionCursoRepository;

    @Mock
    private CursoRepository cursoRepository;

    @Mock
    private DocenteRepository docenteRepository;

    @Mock
    private MatriculaRepository matriculaRepository;

    @Mock
    private NotaCursoRepository notaCursoRepository;

    @InjectMocks
    private AcademicService academicService;

    @Test
    void createNotaRejectsFourthGradeForSameStudentAndCourse() {
        Integer idCurso = 12;
        Integer idAlumno = 34;
        when(alumnoRepository.findById(idAlumno))
                .thenReturn(Optional.of(Alumno.builder().idAlumno(idAlumno).build()));
        when(cursoRepository.findByIdForUpdate(idCurso))
                .thenReturn(Optional.of(Curso.builder().idCurso(idCurso).build()));
        when(notaCursoRepository.countByCurso_IdCursoAndAlumno_IdAlumno(idCurso, idAlumno))
                .thenReturn(3L);

        assertThrows(
                BusinessRuleException.class,
                () -> academicService.createNota(
                        new NotaRequest(
                                idCurso,
                                idAlumno,
                                "Evaluacion 4",
                                new BigDecimal("18.00"),
                                new BigDecimal("25.00")
                        ),
                        adminPrincipal()
                )
        );

        verify(notaCursoRepository, never()).save(org.mockito.ArgumentMatchers.any());
    }

    private AppUserPrincipal adminPrincipal() {
        return new AppUserPrincipal(
                1,
                "admin@example.com",
                "encoded-password",
                "Admin",
                "User",
                "ADMIN",
                null,
                true
        );
    }
}
