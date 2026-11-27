package org.example.gestion_campus.repository;

import java.util.List;
import org.example.gestion_campus.model.AsignacionCurso;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AsignacionCursoRepository extends JpaRepository<AsignacionCurso, Integer> {

    List<AsignacionCurso> findByDocente_IdDocente(Integer idDocente);

    List<AsignacionCurso> findByDocente_IdDocenteAndEstadoTrue(Integer idDocente);

    boolean existsByDocente_IdDocenteAndCurso_IdCurso(
            Integer idDocente,
            Integer idCurso
    );

    boolean existsByDocente_IdDocenteAndCurso_IdCursoAndEstadoTrue(
            Integer idDocente,
            Integer idCurso
    );
}
