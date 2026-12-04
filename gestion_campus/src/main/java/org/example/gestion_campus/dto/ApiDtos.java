package org.example.gestion_campus.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class ApiDtos {

    private ApiDtos() {
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {
    }

    public record LoginResponse(
            String token,
            Integer idUsuario,
            String nombre,
            String apellido,
            String email,
            String rol,
            Integer idPerfil
    ) {
    }

    public record RolRequest(
            @NotBlank @Size(max = 50) String nombreRol,
            String descripcion
    ) {
    }

    public record RolResponse(Integer idRol, String nombreRol, String descripcion) {
    }

    public record UsuarioRequest(
            @NotBlank @Size(min = 8, max = 8) String dni,
            @NotBlank @Size(max = 100) String nombre,
            @NotBlank @Size(max = 100) String apellido,
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank String password,
            @NotNull Boolean estado,
            @NotNull Integer idRol
    ) {
    }

    public record UsuarioResponse(
            Integer idUsuario,
            String dni,
            String nombre,
            String apellido,
            String email,
            Boolean estado,
            LocalDateTime fechaCreacion,
            Integer idRol,
            String nombreRol
    ) {
    }

    public record DocenteRequest(
            @NotNull Integer idUsuario,
            @Size(max = 150) String especialidad,
            @Size(max = 100) String gradoAcademico,
            @Size(max = 20) String telefono
    ) {
    }

    public record DocenteResponse(
            Integer idDocente,
            Integer idUsuario,
            String nombre,
            String apellido,
            String especialidad,
            String gradoAcademico,
            String telefono
    ) {
    }

    public record AlumnoRequest(
            @NotNull Integer idUsuario,
            @Size(max = 8) String dniApoderado,
            @Size(max = 20) String telefono,
            LocalDate fechaNacimiento
    ) {
    }

    public record AlumnoResponse(
            Integer idAlumno,
            Integer idUsuario,
            String nombre,
            String apellido,
            String dniApoderado,
            String telefono,
            LocalDate fechaNacimiento
    ) {
    }

    public record SeccionRequest(
            @NotBlank @Size(max = 50) String nombreSeccion,
            @Size(max = 20) String periodoAcademico,
            @NotNull Integer capacidadMaxima,
            @NotNull Boolean estado
    ) {
    }

    public record SeccionResponse(
            Integer idSeccion,
            String nombreSeccion,
            String periodoAcademico,
            Integer capacidadMaxima,
            Boolean estado
    ) {
    }

    public record MatriculaRequest(
            @NotNull Integer idAlumno,
            @NotNull Integer idSeccion,
            LocalDate fechaMatricula,
            @NotNull Boolean estado
    ) {
    }

    public record MatriculaResponse(
            Integer idMatricula,
            Integer idAlumno,
            String alumnoNombre,
            Integer idSeccion,
            String nombreSeccion,
            LocalDate fechaMatricula,
            Boolean estado
    ) {
    }

    public record CursoRequest(
            @NotNull Integer idSeccion,
            @NotBlank @Size(max = 150) String nombre,
            String descripcion,
            @NotNull Boolean estado
    ) {
    }

    public record CursoResponse(
            Integer idCurso,
            Integer idSeccion,
            String nombreSeccion,
            String nombre,
            String descripcion,
            Boolean estado,
            LocalDateTime fechaCreacion
    ) {
    }

    public record AsignacionRequest(
            @NotNull Integer idDocente,
            @NotNull Integer idCurso,
            @NotNull Boolean estado
    ) {
    }

    public record AsignacionResponse(
            Integer idAsignacion,
            Integer idDocente,
            Integer idCurso,
            String nombreCurso,
            Boolean estado,
            LocalDateTime fechaAsignacion
    ) {
    }

    public record NotaRequest(
            @NotNull Integer idCurso,
            @NotNull Integer idAlumno,
            @NotBlank @Size(max = 100) String nombreEvaluacion,
            @NotNull @DecimalMin("0.00") @DecimalMax("999.99") BigDecimal calificacion,
            @NotNull @DecimalMin("0.00") @DecimalMax("1.00")
            @Digits(integer = 1, fraction = 2) BigDecimal ponderacion
    ) {
    }

    public record NotaResponse(
            Integer idNota,
            Integer idCurso,
            Integer idAlumno,
            String nombreEvaluacion,
            BigDecimal calificacion,
            BigDecimal ponderacion,
            LocalDateTime fechaRegistro
    ) {
    }

    public record NotasConsultaResponse(
            List<NotaResponse> notas,
            BigDecimal promedioPonderado
    ) {
    }

    public record ApiError(
            LocalDateTime timestamp,
            int status,
            String error,
            String message,
            List<String> details
    ) {
    }
}
