package org.example.gestion_campus.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.example.gestion_campus.dto.ApiDtos.AlumnoRequest;
import org.example.gestion_campus.dto.ApiDtos.AlumnoResponse;
import org.example.gestion_campus.dto.ApiDtos.AsignacionRequest;
import org.example.gestion_campus.dto.ApiDtos.AsignacionResponse;
import org.example.gestion_campus.dto.ApiDtos.CursoRequest;
import org.example.gestion_campus.dto.ApiDtos.CursoResponse;
import org.example.gestion_campus.dto.ApiDtos.DocenteRequest;
import org.example.gestion_campus.dto.ApiDtos.DocenteResponse;
import org.example.gestion_campus.dto.ApiDtos.MatriculaRequest;
import org.example.gestion_campus.dto.ApiDtos.MatriculaResponse;
import org.example.gestion_campus.dto.ApiDtos.RolRequest;
import org.example.gestion_campus.dto.ApiDtos.RolResponse;
import org.example.gestion_campus.dto.ApiDtos.SeccionRequest;
import org.example.gestion_campus.dto.ApiDtos.SeccionResponse;
import org.example.gestion_campus.dto.ApiDtos.UsuarioRequest;
import org.example.gestion_campus.dto.ApiDtos.UsuarioResponse;
import org.example.gestion_campus.exception.BusinessRuleException;
import org.example.gestion_campus.exception.ResourceNotFoundException;
import org.example.gestion_campus.model.Alumno;
import org.example.gestion_campus.model.AsignacionCurso;
import org.example.gestion_campus.model.Curso;
import org.example.gestion_campus.model.Docente;
import org.example.gestion_campus.model.Matricula;
import org.example.gestion_campus.model.Rol;
import org.example.gestion_campus.model.Seccion;
import org.example.gestion_campus.model.Usuario;
import org.example.gestion_campus.repository.AlumnoRepository;
import org.example.gestion_campus.repository.AsignacionCursoRepository;
import org.example.gestion_campus.repository.CursoRepository;
import org.example.gestion_campus.repository.DocenteRepository;
import org.example.gestion_campus.repository.MatriculaRepository;
import org.example.gestion_campus.repository.RolRepository;
import org.example.gestion_campus.repository.SeccionRepository;
import org.example.gestion_campus.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final RolRepository rolRepository;
    private final UsuarioRepository usuarioRepository;
    private final DocenteRepository docenteRepository;
    private final AlumnoRepository alumnoRepository;
    private final SeccionRepository seccionRepository;
    private final MatriculaRepository matriculaRepository;
    private final CursoRepository cursoRepository;
    private final AsignacionCursoRepository asignacionCursoRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<RolResponse> getRoles() {
        return rolRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public RolResponse getRol(Integer id) {
        return toResponse(findRol(id));
    }

    @Transactional
    public RolResponse createRol(RolRequest request) {
        ensureValidRoleName(request.nombreRol());
        return toResponse(rolRepository.save(Rol.builder()
                .nombreRol(request.nombreRol())
                .descripcion(request.descripcion())
                .build()));
    }

    @Transactional
    public RolResponse updateRol(Integer id, RolRequest request) {
        Rol rol = findRol(id);
        ensureValidRoleName(request.nombreRol());
        rol.setNombreRol(request.nombreRol());
        rol.setDescripcion(request.descripcion());
        return toResponse(rolRepository.save(rol));
    }

    @Transactional
    public void deleteRol(Integer id) {
        rolRepository.delete(findRol(id));
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> getUsuarios() {
        return usuarioRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse getUsuario(Integer id) {
        return toResponse(findUsuario(id));
    }

    @Transactional
    public UsuarioResponse createUsuario(UsuarioRequest request) {
        Usuario usuario = Usuario.builder()
                .dni(request.dni())
                .nombre(request.nombre())
                .apellido(request.apellido())
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .estado(request.estado())
                .fechaCreacion(LocalDateTime.now())
                .rol(findRol(request.idRol()))
                .build();
        return toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioResponse updateUsuario(Integer id, UsuarioRequest request) {
        Usuario usuario = findUsuario(id);
        usuario.setDni(request.dni());
        usuario.setNombre(request.nombre());
        usuario.setApellido(request.apellido());
        usuario.setEmail(request.email());
        usuario.setPasswordHash(passwordEncoder.encode(request.password()));
        usuario.setEstado(request.estado());
        usuario.setRol(findRol(request.idRol()));
        return toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public void deleteUsuario(Integer id) {
        usuarioRepository.delete(findUsuario(id));
    }

    @Transactional(readOnly = true)
    public List<DocenteResponse> getDocentes() {
        return docenteRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public DocenteResponse getDocente(Integer id) {
        return toResponse(findDocente(id));
    }

    @Transactional
    public DocenteResponse createDocente(DocenteRequest request) {
        return toResponse(docenteRepository.save(Docente.builder()
                .usuario(findUsuario(request.idUsuario()))
                .especialidad(request.especialidad())
                .gradoAcademico(request.gradoAcademico())
                .telefono(request.telefono())
                .build()));
    }

    @Transactional
    public DocenteResponse updateDocente(Integer id, DocenteRequest request) {
        Docente docente = findDocente(id);
        docente.setUsuario(findUsuario(request.idUsuario()));
        docente.setEspecialidad(request.especialidad());
        docente.setGradoAcademico(request.gradoAcademico());
        docente.setTelefono(request.telefono());
        return toResponse(docenteRepository.save(docente));
    }

    @Transactional
    public void deleteDocente(Integer id) {
        docenteRepository.delete(findDocente(id));
    }

    @Transactional(readOnly = true)
    public List<AlumnoResponse> getAlumnos() {
        return alumnoRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public AlumnoResponse getAlumno(Integer id) {
        return toResponse(findAlumno(id));
    }

    @Transactional
    public AlumnoResponse createAlumno(AlumnoRequest request) {
        return toResponse(alumnoRepository.save(Alumno.builder()
                .usuario(findUsuario(request.idUsuario()))
                .dniApoderado(request.dniApoderado())
                .telefono(request.telefono())
                .fechaNacimiento(request.fechaNacimiento())
                .build()));
    }

    @Transactional
    public AlumnoResponse updateAlumno(Integer id, AlumnoRequest request) {
        Alumno alumno = findAlumno(id);
        alumno.setUsuario(findUsuario(request.idUsuario()));
        alumno.setDniApoderado(request.dniApoderado());
        alumno.setTelefono(request.telefono());
        alumno.setFechaNacimiento(request.fechaNacimiento());
        return toResponse(alumnoRepository.save(alumno));
    }

    @Transactional
    public void deleteAlumno(Integer id) {
        alumnoRepository.delete(findAlumno(id));
    }

    @Transactional(readOnly = true)
    public List<SeccionResponse> getSecciones() {
        return seccionRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public SeccionResponse getSeccion(Integer id) {
        return toResponse(findSeccion(id));
    }

    @Transactional
    public SeccionResponse createSeccion(SeccionRequest request) {
        return toResponse(seccionRepository.save(Seccion.builder()
                .nombreSeccion(request.nombreSeccion())
                .periodoAcademico(request.periodoAcademico())
                .capacidadMaxima(request.capacidadMaxima())
                .estado(request.estado())
                .build()));
    }

    @Transactional
    public SeccionResponse updateSeccion(Integer id, SeccionRequest request) {
        Seccion seccion = findSeccion(id);
        seccion.setNombreSeccion(request.nombreSeccion());
        seccion.setPeriodoAcademico(request.periodoAcademico());
        seccion.setCapacidadMaxima(request.capacidadMaxima());
        seccion.setEstado(request.estado());
        return toResponse(seccionRepository.save(seccion));
    }

    @Transactional
    public void deleteSeccion(Integer id) {
        seccionRepository.delete(findSeccion(id));
    }

    @Transactional(readOnly = true)
    public List<MatriculaResponse> getMatriculas() {
        return matriculaRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public MatriculaResponse getMatricula(Integer id) {
        return toResponse(findMatricula(id));
    }

    @Transactional
    public MatriculaResponse createMatricula(MatriculaRequest request) {
        ensureMatriculaUnique(request.idAlumno(), request.idSeccion(), null);
        return toResponse(matriculaRepository.save(Matricula.builder()
                .alumno(findAlumno(request.idAlumno()))
                .seccion(findSeccion(request.idSeccion()))
                .fechaMatricula(request.fechaMatricula() == null
                        ? LocalDate.now() : request.fechaMatricula())
                .estado(request.estado())
                .build()));
    }

    @Transactional
    public MatriculaResponse updateMatricula(Integer id, MatriculaRequest request) {
        Matricula matricula = findMatricula(id);
        ensureMatriculaUnique(request.idAlumno(), request.idSeccion(), id);
        matricula.setAlumno(findAlumno(request.idAlumno()));
        matricula.setSeccion(findSeccion(request.idSeccion()));
        matricula.setFechaMatricula(request.fechaMatricula() == null
                ? matricula.getFechaMatricula() : request.fechaMatricula());
        matricula.setEstado(request.estado());
        return toResponse(matriculaRepository.save(matricula));
    }

    @Transactional
    public void deleteMatricula(Integer id) {
        matriculaRepository.delete(findMatricula(id));
    }

    @Transactional(readOnly = true)
    public List<CursoResponse> getCursos() {
        return cursoRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CursoResponse getCurso(Integer id) {
        return toResponse(findCurso(id));
    }

    @Transactional
    public CursoResponse createCurso(CursoRequest request) {
        return toResponse(cursoRepository.save(Curso.builder()
                .seccion(findSeccion(request.idSeccion()))
                .nombre(request.nombre())
                .descripcion(request.descripcion())
                .estado(request.estado())
                .fechaCreacion(LocalDateTime.now())
                .build()));
    }

    @Transactional
    public CursoResponse updateCurso(Integer id, CursoRequest request) {
        Curso curso = findCurso(id);
        curso.setSeccion(findSeccion(request.idSeccion()));
        curso.setNombre(request.nombre());
        curso.setDescripcion(request.descripcion());
        curso.setEstado(request.estado());
        return toResponse(cursoRepository.save(curso));
    }

    @Transactional
    public void deleteCurso(Integer id) {
        cursoRepository.delete(findCurso(id));
    }

    @Transactional(readOnly = true)
    public List<AsignacionResponse> getAsignaciones() {
        return asignacionCursoRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public AsignacionResponse getAsignacion(Integer id) {
        return toResponse(findAsignacion(id));
    }

    @Transactional
    public AsignacionResponse createAsignacion(AsignacionRequest request) {
        ensureAsignacionUnique(request.idDocente(), request.idCurso(), null);
        return toResponse(asignacionCursoRepository.save(AsignacionCurso.builder()
                .docente(findDocente(request.idDocente()))
                .curso(findCurso(request.idCurso()))
                .estado(request.estado())
                .fechaAsignacion(LocalDateTime.now())
                .build()));
    }

    @Transactional
    public AsignacionResponse updateAsignacion(Integer id, AsignacionRequest request) {
        AsignacionCurso asignacion = findAsignacion(id);
        ensureAsignacionUnique(request.idDocente(), request.idCurso(), id);
        asignacion.setDocente(findDocente(request.idDocente()));
        asignacion.setCurso(findCurso(request.idCurso()));
        asignacion.setEstado(request.estado());
        return toResponse(asignacionCursoRepository.save(asignacion));
    }

    @Transactional
    public void deleteAsignacion(Integer id) {
        asignacionCursoRepository.delete(findAsignacion(id));
    }

    private void ensureMatriculaUnique(Integer idAlumno, Integer idSeccion, Integer currentId) {
        if (matriculaRepository.existsByAlumno_IdAlumnoAndSeccion_IdSeccion(idAlumno, idSeccion)) {
            if (currentId == null) {
                throw new BusinessRuleException("El alumno ya está matriculado en esa sección");
            }
            Matricula current = findMatricula(currentId);
            boolean unchangedPair = current.getAlumno().getIdAlumno().equals(idAlumno)
                    && current.getSeccion().getIdSeccion().equals(idSeccion);
            if (!unchangedPair) {
                throw new BusinessRuleException("El alumno ya está matriculado en esa sección");
            }
        }
    }

    private void ensureValidRoleName(String nombreRol) {
        if (!List.of("ADMIN", "DOCENTE", "ALUMNO").contains(nombreRol)) {
            throw new BusinessRuleException(
                    "El nombre del rol debe ser ADMIN, DOCENTE o ALUMNO"
            );
        }
    }

    private void ensureAsignacionUnique(Integer idDocente, Integer idCurso, Integer currentId) {
        if (asignacionCursoRepository.existsByDocente_IdDocenteAndCurso_IdCurso(
                idDocente, idCurso
        )) {
            if (currentId == null) {
                throw new BusinessRuleException("El docente ya está asignado a ese curso");
            }
            AsignacionCurso current = findAsignacion(currentId);
            boolean unchangedPair = current.getDocente().getIdDocente().equals(idDocente)
                    && current.getCurso().getIdCurso().equals(idCurso);
            if (!unchangedPair) {
                throw new BusinessRuleException("El docente ya está asignado a ese curso");
            }
        }
    }

    private Rol findRol(Integer id) {
        return rolRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No se encontró el rol " + id));
    }

    private Usuario findUsuario(Integer id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró el usuario " + id
                ));
    }

    private Docente findDocente(Integer id) {
        return docenteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró el docente " + id
                ));
    }

    private Alumno findAlumno(Integer id) {
        return alumnoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró el alumno " + id
                ));
    }

    private Seccion findSeccion(Integer id) {
        return seccionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró la sección " + id
                ));
    }

    private Matricula findMatricula(Integer id) {
        return matriculaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró la matrícula " + id
                ));
    }

    private Curso findCurso(Integer id) {
        return cursoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró el curso " + id
                ));
    }

    private AsignacionCurso findAsignacion(Integer id) {
        return asignacionCursoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró la asignación " + id
                ));
    }

    private RolResponse toResponse(Rol rol) {
        return new RolResponse(rol.getIdRol(), rol.getNombreRol(), rol.getDescripcion());
    }

    private UsuarioResponse toResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getIdUsuario(),
                usuario.getDni(),
                usuario.getNombre(),
                usuario.getApellido(),
                usuario.getEmail(),
                usuario.getEstado(),
                usuario.getFechaCreacion(),
                usuario.getRol() == null ? null : usuario.getRol().getIdRol(),
                usuario.getRol() == null ? null : usuario.getRol().getNombreRol()
        );
    }

    private DocenteResponse toResponse(Docente docente) {
        return new DocenteResponse(
                docente.getIdDocente(),
                docente.getUsuario().getIdUsuario(),
                docente.getUsuario().getNombre(),
                docente.getUsuario().getApellido(),
                docente.getEspecialidad(),
                docente.getGradoAcademico(),
                docente.getTelefono()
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

    private SeccionResponse toResponse(Seccion seccion) {
        return new SeccionResponse(
                seccion.getIdSeccion(),
                seccion.getNombreSeccion(),
                seccion.getPeriodoAcademico(),
                seccion.getCapacidadMaxima(),
                seccion.getEstado()
        );
    }

    private MatriculaResponse toResponse(Matricula matricula) {
        return new MatriculaResponse(
                matricula.getIdMatricula(),
                matricula.getAlumno().getIdAlumno(),
                matricula.getAlumno().getUsuario().getNombre() + " "
                        + matricula.getAlumno().getUsuario().getApellido(),
                matricula.getSeccion().getIdSeccion(),
                matricula.getSeccion().getNombreSeccion(),
                matricula.getFechaMatricula(),
                matricula.getEstado()
        );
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

    private AsignacionResponse toResponse(AsignacionCurso asignacion) {
        return new AsignacionResponse(
                asignacion.getIdAsignacion(),
                asignacion.getDocente().getIdDocente(),
                asignacion.getCurso().getIdCurso(),
                asignacion.getCurso().getNombre(),
                asignacion.getEstado(),
                asignacion.getFechaAsignacion()
        );
    }
}
