package org.example.gestion_campus.repository;

import java.util.List;
import org.example.gestion_campus.model.Matricula;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MatriculaRepository extends JpaRepository<Matricula, Integer> {

    List<Matricula> findBySeccion_IdSeccion(Integer idSeccion);

    List<Matricula> findByAlumno_IdAlumno(Integer idAlumno);

    List<Matricula> findByAlumno_IdAlumnoAndEstadoTrue(Integer idAlumno);

    List<Matricula> findBySeccion_IdSeccionAndEstadoTrue(Integer idSeccion);

    boolean existsByAlumno_IdAlumnoAndSeccion_IdSeccion(Integer idAlumno, Integer idSeccion);
}
