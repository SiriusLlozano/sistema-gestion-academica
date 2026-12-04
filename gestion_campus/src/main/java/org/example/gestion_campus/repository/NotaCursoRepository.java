package org.example.gestion_campus.repository;

import jakarta.persistence.LockModeType;
import java.math.BigDecimal;
import java.util.List;
import org.example.gestion_campus.model.NotaCurso;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotaCursoRepository extends JpaRepository<NotaCurso, Integer> {

    List<NotaCurso> findByCurso_IdCursoAndAlumno_IdAlumno(
            Integer idCurso,
            Integer idAlumno
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select n
            from NotaCurso n
            where n.curso.idCurso = :idCurso and n.alumno.idAlumno = :idAlumno
            """)
    List<NotaCurso> findByCursoAndAlumnoForUpdate(
            @Param("idCurso") Integer idCurso,
            @Param("idAlumno") Integer idAlumno
    );

    @Query("""
            select coalesce(sum(n.calificacion * n.ponderacion), 0)
            from NotaCurso n
            where n.curso.idCurso = :idCurso and n.alumno.idAlumno = :idAlumno
            """)
    BigDecimal calcularSumaPonderada(
            @Param("idCurso") Integer idCurso,
            @Param("idAlumno") Integer idAlumno
    );
}
