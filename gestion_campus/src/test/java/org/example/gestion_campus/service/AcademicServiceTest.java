package org.example.gestion_campus.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.example.gestion_campus.dto.ApiDtos.NotaRequest;
import org.example.gestion_campus.dto.ApiDtos.NotaResponse;
import org.example.gestion_campus.exception.BusinessRuleException;
import org.example.gestion_campus.model.Alumno;
import org.example.gestion_campus.model.Curso;
import org.example.gestion_campus.model.NotaCurso;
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
        when(notaCursoRepository.findByCursoAndAlumnoForUpdate(idCurso, idAlumno))
                .thenReturn(List.of(
                        existingNote(1, "0.30"),
                        existingNote(2, "0.30"),
                        existingNote(3, "0.40")
                ));

        assertThrows(
                BusinessRuleException.class,
                () -> academicService.createNota(
                        new NotaRequest(
                                idCurso,
                                idAlumno,
                                "Evaluacion 4",
                                new BigDecimal("18.00"),
                                new BigDecimal("0.25")
                        ),
                        adminPrincipal()
                )
        );

        verify(notaCursoRepository, never()).save(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void createNotaRejectsWeightOverOneHundredPercent() {
        Integer idCurso = 12;
        Integer idAlumno = 34;
        when(alumnoRepository.findById(idAlumno))
                .thenReturn(Optional.of(Alumno.builder().idAlumno(idAlumno).build()));
        when(cursoRepository.findByIdForUpdate(idCurso))
                .thenReturn(Optional.of(Curso.builder().idCurso(idCurso).build()));
        when(notaCursoRepository.findByCursoAndAlumnoForUpdate(idCurso, idAlumno))
                .thenReturn(List.of(
                        existingNote(1, "0.40"),
                        existingNote(2, "0.40")
                ));

        assertThrows(
                BusinessRuleException.class,
                () -> academicService.createNota(
                        new NotaRequest(
                                idCurso,
                                idAlumno,
                                "Practica 3",
                                new BigDecimal("18.00"),
                                new BigDecimal("0.30")
                        ),
                        adminPrincipal()
                )
        );

        verify(notaCursoRepository, never()).save(any());
    }

    @Test
    void createThirdNotaRequiresWeightsToSumToOneHundredPercent() {
        Integer idCurso = 12;
        Integer idAlumno = 34;
        when(alumnoRepository.findById(idAlumno))
                .thenReturn(Optional.of(Alumno.builder().idAlumno(idAlumno).build()));
        when(cursoRepository.findByIdForUpdate(idCurso))
                .thenReturn(Optional.of(Curso.builder().idCurso(idCurso).build()));
        when(notaCursoRepository.findByCursoAndAlumnoForUpdate(idCurso, idAlumno))
                .thenReturn(List.of(
                        existingNote(1, "0.30"),
                        existingNote(2, "0.30")
                ));

        assertThrows(
                BusinessRuleException.class,
                () -> academicService.createNota(
                        new NotaRequest(
                                idCurso,
                                idAlumno,
                                "Practica 3",
                                new BigDecimal("18.00"),
                                new BigDecimal("0.30")
                        ),
                        adminPrincipal()
                )
        );

        verify(notaCursoRepository, never()).save(any());
    }

    @Test
    void createThirdNotaAcceptsWeightsThatSumToOneHundredPercent() {
        Integer idCurso = 12;
        Integer idAlumno = 34;
        Curso curso = Curso.builder().idCurso(idCurso).build();
        Alumno alumno = Alumno.builder().idAlumno(idAlumno).build();
        when(alumnoRepository.findById(idAlumno)).thenReturn(Optional.of(alumno));
        when(cursoRepository.findByIdForUpdate(idCurso)).thenReturn(Optional.of(curso));
        when(cursoRepository.findById(idCurso)).thenReturn(Optional.of(curso));
        when(notaCursoRepository.findByCursoAndAlumnoForUpdate(idCurso, idAlumno))
                .thenReturn(List.of(
                        existingNote(1, "0.30"),
                        existingNote(2, "0.30")
                ));
        when(notaCursoRepository.save(any())).thenAnswer(invocation -> {
            NotaCurso saved = invocation.getArgument(0);
            saved.setIdNota(3);
            return saved;
        });

        NotaResponse result = academicService.createNota(
                new NotaRequest(
                        idCurso,
                        idAlumno,
                        "Practica 3",
                        new BigDecimal("18.00"),
                        new BigDecimal("0.40")
                ),
                adminPrincipal()
        );

        assertEquals(new BigDecimal("0.40"), result.ponderacion());
        assertEquals(idCurso, result.idCurso());
        assertEquals(idAlumno, result.idAlumno());
    }

    private NotaCurso existingNote(Integer id, String ponderacion) {
        return NotaCurso.builder()
                .idNota(id)
                .ponderacion(new BigDecimal(ponderacion))
                .build();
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
