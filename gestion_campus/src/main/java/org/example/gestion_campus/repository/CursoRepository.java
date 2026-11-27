package org.example.gestion_campus.repository;

import java.util.List;
import org.example.gestion_campus.model.Curso;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CursoRepository extends JpaRepository<Curso, Integer> {

    List<Curso> findBySeccion_IdSeccion(Integer idSeccion);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Curso c where c.idCurso = :idCurso")
    java.util.Optional<Curso> findByIdForUpdate(@Param("idCurso") Integer idCurso);
}
