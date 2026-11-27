package org.example.gestion_campus.repository;

import java.util.Optional;
import org.example.gestion_campus.model.Alumno;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlumnoRepository extends JpaRepository<Alumno, Integer> {

    Optional<Alumno> findByUsuarioIdUsuario(Integer idUsuario);
}
