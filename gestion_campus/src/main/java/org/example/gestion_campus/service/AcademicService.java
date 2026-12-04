package org.example.gestion_campus.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.example.gestion_campus.dto.ApiDtos.AlumnoResponse;
import org.example.gestion_campus.dto.ApiDtos.CursoResponse;
import org.example.gestion_campus.dto.ApiDtos.NotaRequest;
import org.example.gestion_campus.dto.ApiDtos.NotaResponse;
import org.example.gestion_campus.dto.ApiDtos.NotasConsultaResponse;
import org.example.gestion_campus.exception.BusinessRuleException;
import org.example.gestion_campus.exception.ResourceNotFoundException;
import org.example.gestion_campus.model.Alumno;
import org.example.gestion_campus.model.AsignacionCurso;
import org.example.gestion_campus.model.Curso;
import org.example.gestion_campus.model.NotaCurso;
import org.example.gestion_campus.repository.AlumnoRepository;
import org.example.gestion_campus.repository.AsignacionCursoRepository;
import org.example.gestion_campus.repository.CursoRepository;
import org.example.gestion_campus.repository.DocenteRepository;
import org.example.gestion_campus.repository.MatriculaRepository;
import org.example.gestion_campus.repository.NotaCursoRepository;
import org.example.gestion_campus.security.AppUserPrincipal;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AcademicService {

    private static final long MAX_NOTAS_POR_CURSO = 3;

    private final AlumnoRepository alumnoRepository;
    private final AsignacionCursoRepository asignacionCursoRepository;
    private final CursoRepository cursoRepository;
    private final DocenteRepository docenteRepository;
    private final MatriculaRepository matriculaRepository;
    private final NotaCursoRepository notaCursoRepository;

    @Transactional(readOnly = true)
    public List<CursoResponse> getCursosDocente(
            Integer idDocente,
            AppUserPrincipal principal
    ) {
        if ("DOCENTE".equals(principal.getNombreRol())
                && !idDocente.equals(principal.getIdPerfil())) {
            throw new AccessDeniedException("No puede consultar los cursos de otro docente");
        }
        docenteRepository.findById(idDocente)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró el docente " + idDocente
                ));
        return asignacionCursoRepository.findByDocente_IdDocenteAndEstadoTrue(idDocente)
                .stream()
                .map(AsignacionCurso::getCurso)
                .filter(curso -> Boolean.TRUE.equals(curso.getEstado()))
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AlumnoResponse> getAlumnosCurso(
            Integer idCurso,
            AppUserPrincipal principal
    ) {
        Curso curso = findCurso(idCurso);
        ensureDocenteAsignado(principal, idCurso);
        return matriculaRepository.findBySeccion_IdSeccionAndEstadoTrue(
                        curso.getSeccion().getIdSeccion()
                ).stream()
                .map(matricula -> matricula.getAlumno())
                .filter(alumno -> Boolean.TRUE.equals(alumno.getUsuario().getEstado()))
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CursoResponse> getCursosAlumno(
            Integer idAlumno,
            AppUserPrincipal principal
    ) {
        ensureOwnAlumno(principal, idAlumno);
        findAlumno(idAlumno);
        return matriculaRepository.findByAlumno_IdAlumnoAndEstadoTrue(idAlumno).stream()
                .flatMap(matricula -> cursoRepository.findBySeccion_IdSeccion(
                        matricula.getSeccion().getIdSeccion()
                ).stream())
                .filter(curso -> Boolean.TRUE.equals(curso.getEstado()))
                .distinct()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<NotaResponse> getNotas(AppUserPrincipal principal) {
        List<NotaCurso> notas = notaCursoRepository.findAll();
        if ("ADMIN".equals(principal.getNombreRol())) {
            return notas.stream().map(this::toResponse).toList();
        }
        return notas.stream()
                .filter(nota -> esVisibleParaDocente(principal, nota.getCurso().getIdCurso()))
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public NotaResponse getNota(Integer idNota, AppUserPrincipal principal) {
        NotaCurso nota = notaCursoRepository.findById(idNota)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró la nota " + idNota
                ));
        ensureDocenteAsignado(principal, nota.getCurso().getIdCurso());
        return toResponse(nota);
    }

    @Transactional
    public NotaResponse createNota(NotaRequest request, AppUserPrincipal principal) {
        ensureDocenteAsignado(principal, request.idCurso());
        findAlumno(request.idAlumno());
        ensureNotaWeightDistribution(
                request.idCurso(), request.idAlumno(), null, request.ponderacion()
        );
        return toResponse(notaCursoRepository.save(NotaCurso.builder()
                .curso(findCurso(request.idCurso()))
                .alumno(findAlumno(request.idAlumno()))
                .nombreEvaluacion(request.nombreEvaluacion())
                .calificacion(request.calificacion())
                .ponderacion(request.ponderacion())
                .fechaRegistro(LocalDateTime.now())
                .build()));
    }

    @Transactional
    public NotaResponse updateNota(
            Integer idNota,
            NotaRequest request,
            AppUserPrincipal principal
    ) {
        NotaCurso nota = notaCursoRepository.findById(idNota)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró la nota " + idNota
                ));
        ensureDocenteAsignado(principal, nota.getCurso().getIdCurso());
        ensureDocenteAsignado(principal, request.idCurso());
        findAlumno(request.idAlumno());
        ensureNotaWeightDistribution(
                request.idCurso(), request.idAlumno(), idNota, request.ponderacion()
        );
        nota.setCurso(findCurso(request.idCurso()));
        nota.setAlumno(findAlumno(request.idAlumno()));
        nota.setNombreEvaluacion(request.nombreEvaluacion());
        nota.setCalificacion(request.calificacion());
        nota.setPonderacion(request.ponderacion());
        return toResponse(notaCursoRepository.save(nota));
    }

    @Transactional
    public void deleteNota(Integer idNota, AppUserPrincipal principal) {
        NotaCurso nota = notaCursoRepository.findById(idNota)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró la nota " + idNota
                ));
        ensureDocenteAsignado(principal, nota.getCurso().getIdCurso());
        notaCursoRepository.delete(nota);
    }

    @Transactional(readOnly = true)
    public NotasConsultaResponse getNotasCursoAlumno(
            Integer idCurso,
            Integer idAlumno,
            AppUserPrincipal principal
    ) {
        findCurso(idCurso);
        findAlumno(idAlumno);
        if ("ALUMNO".equals(principal.getNombreRol())) {
            ensureOwnAlumno(principal, idAlumno);
        } else {
            ensureDocenteAsignado(principal, idCurso);
        }
        List<NotaResponse> notas = notaCursoRepository
                .findByCurso_IdCursoAndAlumno_IdAlumno(idCurso, idAlumno)
                .stream()
                .map(this::toResponse)
                .toList();
        BigDecimal promedioPonderado = notaCursoRepository
                .calcularSumaPonderada(idCurso, idAlumno);
        return new NotasConsultaResponse(
                notas,
                promedioPonderado == null ? BigDecimal.ZERO : promedioPonderado
        );
    }

    private void ensureNotaWeightDistribution(
            Integer idCurso,
            Integer idAlumno,
            Integer notaActualId,
            BigDecimal nuevaPonderacion
    ) {
        cursoRepository.findByIdForUpdate(idCurso)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró el curso " + idCurso
                ));

        List<NotaCurso> otherNotes = notaCursoRepository
                .findByCursoAndAlumnoForUpdate(idCurso, idAlumno)
                .stream()
                .filter(note -> notaActualId == null || !notaActualId.equals(note.getIdNota()))
                .toList();
        long projectedCount = otherNotes.size() + 1L;
        if (projectedCount > MAX_NOTAS_POR_CURSO) {
            throw new BusinessRuleException(
                    "Un alumno no puede tener más de 3 notas en un mismo curso"
            );
        }

        BigDecimal projectedWeight = otherNotes.stream()
                .map(NotaCurso::getPonderacion)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .add(nuevaPonderacion);
        if (projectedWeight.compareTo(BigDecimal.ONE) > 0) {
            throw new BusinessRuleException(
                    "La suma de las ponderaciones no puede superar el 100%"
            );
        }
        if (projectedCount == MAX_NOTAS_POR_CURSO
                && projectedWeight.compareTo(BigDecimal.ONE) != 0) {
            throw new BusinessRuleException(
                    "Al completar las 3 evaluaciones, las ponderaciones deben sumar 100%"
            );
        }
    }

    private void ensureOwnAlumno(AppUserPrincipal principal, Integer idAlumno) {
        if ("ALUMNO".equals(principal.getNombreRol())
                && !idAlumno.equals(principal.getIdPerfil())) {
            throw new AccessDeniedException("Solo puede consultar su propia información");
        }
    }

    private void ensureDocenteAsignado(AppUserPrincipal principal, Integer idCurso) {
        if ("DOCENTE".equals(principal.getNombreRol())
                && !asignacionCursoRepository
                .existsByDocente_IdDocenteAndCurso_IdCursoAndEstadoTrue(
                        principal.getIdPerfil(), idCurso
                )) {
            throw new AccessDeniedException("No está asignado a este curso");
        }
    }

    private boolean esVisibleParaDocente(AppUserPrincipal principal, Integer idCurso) {
        return "ADMIN".equals(principal.getNombreRol())
                || asignacionCursoRepository
                .existsByDocente_IdDocenteAndCurso_IdCursoAndEstadoTrue(
                        principal.getIdPerfil(), idCurso
                );
    }

    private Curso findCurso(Integer id) {
        return cursoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró el curso " + id
                ));
    }

    private Alumno findAlumno(Integer id) {
        return alumnoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró el alumno " + id
                ));
    }

    private CursoResponse toResponse(Curso curso) {
        return new CursoResponse(
                curso.getIdCurso(),
                curso.getSeccion().getIdSeccion(),
                curso.getSeccion().getNombreSeccion(),
                curso.getNombre(),
                curso.getDescripcion(),
                curso.getEstado(),
                curso.getFechaCreacion()
        );
    }

    private AlumnoResponse toResponse(Alumno alumno) {
        return new AlumnoResponse(
                alumno.getIdAlumno(),
                alumno.getUsuario().getIdUsuario(),
                alumno.getUsuario().getNombre(),
                alumno.getUsuario().getApellido(),
                alumno.getDniApoderado(),
                alumno.getTelefono(),
                alumno.getFechaNacimiento()
        );
    }

    private NotaResponse toResponse(NotaCurso nota) {
        return new NotaResponse(
                nota.getIdNota(),
                nota.getCurso().getIdCurso(),
                nota.getAlumno().getIdAlumno(),
                nota.getNombreEvaluacion(),
                nota.getCalificacion(),
                nota.getPonderacion(),
                nota.getFechaRegistro()
        );
    }
}
