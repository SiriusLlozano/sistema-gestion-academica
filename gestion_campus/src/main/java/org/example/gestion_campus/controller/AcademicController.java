package org.example.gestion_campus.controller;

import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.example.gestion_campus.dto.ApiDtos.AlumnoResponse;
import org.example.gestion_campus.dto.ApiDtos.CursoResponse;
import org.example.gestion_campus.dto.ApiDtos.NotaRequest;
import org.example.gestion_campus.dto.ApiDtos.NotaResponse;
import org.example.gestion_campus.dto.ApiDtos.NotasConsultaResponse;
import org.example.gestion_campus.security.AppUserPrincipal;
import org.example.gestion_campus.service.AcademicService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AcademicController {

    private final AcademicService academicService;

    @GetMapping("/docentes/{idDocente}/cursos")
    public List<CursoResponse> getCursosDocente(
            @PathVariable Integer idDocente,
            @AuthenticationPrincipal AppUserPrincipal principal
    ) {
        return academicService.getCursosDocente(idDocente, principal);
    }

    @GetMapping("/cursos/{idCurso}/alumnos")
    public List<AlumnoResponse> getAlumnosCurso(
            @PathVariable Integer idCurso,
            @AuthenticationPrincipal AppUserPrincipal principal
    ) {
        return academicService.getAlumnosCurso(idCurso, principal);
    }

    @GetMapping("/alumnos/{idAlumno}/cursos")
    public List<CursoResponse> getCursosAlumno(
            @PathVariable Integer idAlumno,
            @AuthenticationPrincipal AppUserPrincipal principal
    ) {
        return academicService.getCursosAlumno(idAlumno, principal);
    }

    @GetMapping("/notas")
    public List<NotaResponse> getNotas(
            @AuthenticationPrincipal AppUserPrincipal principal
    ) {
        return academicService.getNotas(principal);
    }

    @GetMapping("/notas/{idNota}")
    public NotaResponse getNota(
            @PathVariable Integer idNota,
            @AuthenticationPrincipal AppUserPrincipal principal
    ) {
        return academicService.getNota(idNota, principal);
    }

    @PostMapping("/notas")
    public ResponseEntity<NotaResponse> createNota(
            @Valid @RequestBody NotaRequest request,
            @AuthenticationPrincipal AppUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(academicService.createNota(request, principal));
    }

    @PutMapping("/notas/{idNota}")
    public NotaResponse updateNota(
            @PathVariable Integer idNota,
            @Valid @RequestBody NotaRequest request,
            @AuthenticationPrincipal AppUserPrincipal principal
    ) {
        return academicService.updateNota(idNota, request, principal);
    }

    @DeleteMapping("/notas/{idNota}")
    public ResponseEntity<Void> deleteNota(
            @PathVariable Integer idNota,
            @AuthenticationPrincipal AppUserPrincipal principal
    ) {
        academicService.deleteNota(idNota, principal);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/notas/curso/{idCurso}/alumno/{idAlumno}")
    public NotasConsultaResponse getNotasCursoAlumno(
            @PathVariable Integer idCurso,
            @PathVariable Integer idAlumno,
            @AuthenticationPrincipal AppUserPrincipal principal
    ) {
        return academicService.getNotasCursoAlumno(idCurso, idAlumno, principal);
    }
}
