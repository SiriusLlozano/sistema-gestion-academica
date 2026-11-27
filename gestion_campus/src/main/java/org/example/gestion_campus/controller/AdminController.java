package org.example.gestion_campus.controller;

import jakarta.validation.Valid;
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
import org.example.gestion_campus.service.AdminService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/roles")
    public List<RolResponse> getRoles() {
        return adminService.getRoles();
    }

    @GetMapping("/roles/{id}")
    public RolResponse getRol(@PathVariable Integer id) {
        return adminService.getRol(id);
    }

    @PostMapping("/roles")
    public ResponseEntity<RolResponse> createRol(@Valid @RequestBody RolRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createRol(request));
    }

    @PutMapping("/roles/{id}")
    public RolResponse updateRol(
            @PathVariable Integer id,
            @Valid @RequestBody RolRequest request
    ) {
        return adminService.updateRol(id, request);
    }

    @DeleteMapping("/roles/{id}")
    public ResponseEntity<Void> deleteRol(@PathVariable Integer id) {
        adminService.deleteRol(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/usuarios")
    public List<UsuarioResponse> getUsuarios() {
        return adminService.getUsuarios();
    }

    @GetMapping("/usuarios/{id}")
    public UsuarioResponse getUsuario(@PathVariable Integer id) {
        return adminService.getUsuario(id);
    }

    @PostMapping("/usuarios")
    public ResponseEntity<UsuarioResponse> createUsuario(
            @Valid @RequestBody UsuarioRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createUsuario(request));
    }

    @PutMapping("/usuarios/{id}")
    public UsuarioResponse updateUsuario(
            @PathVariable Integer id,
            @Valid @RequestBody UsuarioRequest request
    ) {
        return adminService.updateUsuario(id, request);
    }

    @DeleteMapping("/usuarios/{id}")
    public ResponseEntity<Void> deleteUsuario(@PathVariable Integer id) {
        adminService.deleteUsuario(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/docentes")
    public List<DocenteResponse> getDocentes() {
        return adminService.getDocentes();
    }

    @GetMapping("/docentes/{id}")
    public DocenteResponse getDocente(@PathVariable Integer id) {
        return adminService.getDocente(id);
    }

    @PostMapping("/docentes")
    public ResponseEntity<DocenteResponse> createDocente(
            @Valid @RequestBody DocenteRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createDocente(request));
    }

    @PutMapping("/docentes/{id}")
    public DocenteResponse updateDocente(
            @PathVariable Integer id,
            @Valid @RequestBody DocenteRequest request
    ) {
        return adminService.updateDocente(id, request);
    }

    @DeleteMapping("/docentes/{id}")
    public ResponseEntity<Void> deleteDocente(@PathVariable Integer id) {
        adminService.deleteDocente(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/alumnos")
    public List<AlumnoResponse> getAlumnos() {
        return adminService.getAlumnos();
    }

    @GetMapping("/alumnos/{id}")
    public AlumnoResponse getAlumno(@PathVariable Integer id) {
        return adminService.getAlumno(id);
    }

    @PostMapping("/alumnos")
    public ResponseEntity<AlumnoResponse> createAlumno(
            @Valid @RequestBody AlumnoRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createAlumno(request));
    }

    @PutMapping("/alumnos/{id}")
    public AlumnoResponse updateAlumno(
            @PathVariable Integer id,
            @Valid @RequestBody AlumnoRequest request
    ) {
        return adminService.updateAlumno(id, request);
    }

    @DeleteMapping("/alumnos/{id}")
    public ResponseEntity<Void> deleteAlumno(@PathVariable Integer id) {
        adminService.deleteAlumno(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/secciones")
    public List<SeccionResponse> getSecciones() {
        return adminService.getSecciones();
    }

    @GetMapping("/secciones/{id}")
    public SeccionResponse getSeccion(@PathVariable Integer id) {
        return adminService.getSeccion(id);
    }

    @PostMapping("/secciones")
    public ResponseEntity<SeccionResponse> createSeccion(
            @Valid @RequestBody SeccionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createSeccion(request));
    }

    @PutMapping("/secciones/{id}")
    public SeccionResponse updateSeccion(
            @PathVariable Integer id,
            @Valid @RequestBody SeccionRequest request
    ) {
        return adminService.updateSeccion(id, request);
    }

    @DeleteMapping("/secciones/{id}")
    public ResponseEntity<Void> deleteSeccion(@PathVariable Integer id) {
        adminService.deleteSeccion(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/matriculas")
    public List<MatriculaResponse> getMatriculas() {
        return adminService.getMatriculas();
    }

    @GetMapping("/matriculas/{id}")
    public MatriculaResponse getMatricula(@PathVariable Integer id) {
        return adminService.getMatricula(id);
    }

    @PostMapping("/matriculas")
    public ResponseEntity<MatriculaResponse> createMatricula(
            @Valid @RequestBody MatriculaRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createMatricula(request));
    }

    @PutMapping("/matriculas/{id}")
    public MatriculaResponse updateMatricula(
            @PathVariable Integer id,
            @Valid @RequestBody MatriculaRequest request
    ) {
        return adminService.updateMatricula(id, request);
    }

    @DeleteMapping("/matriculas/{id}")
    public ResponseEntity<Void> deleteMatricula(@PathVariable Integer id) {
        adminService.deleteMatricula(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/cursos")
    public List<CursoResponse> getCursos() {
        return adminService.getCursos();
    }

    @GetMapping("/cursos/{id}")
    public CursoResponse getCurso(@PathVariable Integer id) {
        return adminService.getCurso(id);
    }

    @PostMapping("/cursos")
    public ResponseEntity<CursoResponse> createCurso(
            @Valid @RequestBody CursoRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createCurso(request));
    }

    @PutMapping("/cursos/{id}")
    public CursoResponse updateCurso(
            @PathVariable Integer id,
            @Valid @RequestBody CursoRequest request
    ) {
        return adminService.updateCurso(id, request);
    }

    @DeleteMapping("/cursos/{id}")
    public ResponseEntity<Void> deleteCurso(@PathVariable Integer id) {
        adminService.deleteCurso(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/asignaciones")
    public List<AsignacionResponse> getAsignaciones() {
        return adminService.getAsignaciones();
    }

    @GetMapping("/asignaciones/{id}")
    public AsignacionResponse getAsignacion(@PathVariable Integer id) {
        return adminService.getAsignacion(id);
    }

    @PostMapping("/asignaciones")
    public ResponseEntity<AsignacionResponse> createAsignacion(
            @Valid @RequestBody AsignacionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createAsignacion(request));
    }

    @PutMapping("/asignaciones/{id}")
    public AsignacionResponse updateAsignacion(
            @PathVariable Integer id,
            @Valid @RequestBody AsignacionRequest request
    ) {
        return adminService.updateAsignacion(id, request);
    }

    @DeleteMapping("/asignaciones/{id}")
    public ResponseEntity<Void> deleteAsignacion(@PathVariable Integer id) {
        adminService.deleteAsignacion(id);
        return ResponseEntity.noContent().build();
    }
}
