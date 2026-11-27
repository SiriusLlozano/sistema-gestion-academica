package org.example.gestion_campus.repository;

import java.util.Optional;
import org.example.gestion_campus.model.Docente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocenteRepository extends JpaRepository<Docente, Integer> {

    Optional<Docente> findByUsuarioIdUsuario(Integer idUsuario);
}
