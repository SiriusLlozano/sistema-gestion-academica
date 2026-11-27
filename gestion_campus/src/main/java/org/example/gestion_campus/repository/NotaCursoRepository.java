package org.example.gestion_campus.repository;

import java.math.BigDecimal;
import java.util.List;
import org.example.gestion_campus.model.NotaCurso;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotaCursoRepository extends JpaRepository<NotaCurso, Integer> {

    List<NotaCurso> findByCurso_IdCursoAndAlumno_IdAlumno(
            Integer idCurso,
            Integer idAlumno
    );

    long countByCurso_IdCursoAndAlumno_IdAlumno(Integer idCurso, Integer idAlumno);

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
