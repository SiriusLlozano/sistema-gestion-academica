CREATE DATABASE IF NOT EXISTS bd_gestion_academica
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE bd_gestion_academica;

-- ==========================================================
-- 1. TABLAS INDEPENDIENTES (Sin claves foráneas)
-- ==========================================================

CREATE TABLE rol (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre_rol VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT
);

CREATE TABLE seccion (
    id_seccion INT AUTO_INCREMENT PRIMARY KEY,
    nombre_seccion VARCHAR(50) NOT NULL,
    periodo_academico VARCHAR(20) NOT NULL,
    capacidad_maxima INT NOT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1
);

-- ==========================================================
-- 2. TABLA USUARIO Y PERFILES (Relación 1 a 1 con docente/alumno)
-- ==========================================================

CREATE TABLE usuario (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    dni VARCHAR(8) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_rol INT NOT NULL,
    CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol) REFERENCES rol(id_rol)
);

CREATE TABLE docente (
    id_docente INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE,
    especialidad VARCHAR(150) NOT NULL,
    grado_academico VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    CONSTRAINT fk_docente_usuario FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
        ON DELETE CASCADE
);

CREATE TABLE alumno (
    id_alumno INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE,
    dni_apoderado VARCHAR(8),
    telefono VARCHAR(20),
    fecha_nacimiento DATE NOT NULL,
    CONSTRAINT fk_alumno_usuario FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
        ON DELETE CASCADE
);

-- ==========================================================
-- 3. TABLAS ACADÉMICAS Y DE MOVIMIENTO
-- ==========================================================

CREATE TABLE matricula (
    id_matricula INT AUTO_INCREMENT PRIMARY KEY,
    id_alumno INT NOT NULL,
    id_seccion INT NOT NULL,
    fecha_matricula DATE NOT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_matricula_alumno FOREIGN KEY (id_alumno) REFERENCES alumno(id_alumno),
    CONSTRAINT fk_matricula_seccion FOREIGN KEY (id_seccion) REFERENCES seccion(id_seccion),
    CONSTRAINT uq_alumno_seccion UNIQUE (id_alumno, id_seccion)
);

CREATE TABLE curso (
    id_curso INT AUTO_INCREMENT PRIMARY KEY,
    id_seccion INT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_curso_seccion FOREIGN KEY (id_seccion) REFERENCES seccion(id_seccion)
);

CREATE TABLE asignacion_curso (
    id_asignacion INT AUTO_INCREMENT PRIMARY KEY,
    id_docente INT NOT NULL,
    id_curso INT NOT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    fecha_asignacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_asignacion_docente FOREIGN KEY (id_docente) REFERENCES docente(id_docente),
    CONSTRAINT fk_asignacion_curso FOREIGN KEY (id_curso) REFERENCES curso(id_curso),
    CONSTRAINT uq_docente_curso UNIQUE (id_docente, id_curso)
);

CREATE TABLE nota_curso (
    id_nota INT AUTO_INCREMENT PRIMARY KEY,
    id_curso INT NOT NULL,
    id_alumno INT NOT NULL,
    nombre_evaluacion VARCHAR(100) NOT NULL,
    calificacion DECIMAL(5,2) NOT NULL,
    ponderacion DECIMAL(5,2) NOT NULL,
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_nota_curso FOREIGN KEY (id_curso) REFERENCES curso(id_curso),
    CONSTRAINT fk_nota_alumno FOREIGN KEY (id_alumno) REFERENCES alumno(id_alumno)
);

-- ==========================================================
-- 4. DATOS INICIALES DE PRUEBA (Seed Data)
-- ==========================================================

INSERT INTO rol (nombre_rol, descripcion) VALUES
('ADMIN', 'Administrador con acceso total (CRUD) a usuarios, cursos y asignaciones'),
('DOCENTE', 'Profesor con consulta de cursos/alumnos y registro de hasta 3 notas'),
('ALUMNO', 'Estudiante con acceso de solo lectura a sus cursos y notas');

INSERT INTO seccion (nombre_seccion, periodo_academico, capacidad_maxima, estado) VALUES
('A-101', '2026-I', 30, 1),
('B-202', '2026-I', 25, 1);

-- Nota: En Spring Security reemplaza '123456' por un hash BCrypt o créalos desde un CommandLineRunner
INSERT INTO usuario (dni, nombre, apellido, email, password_hash, estado, id_rol) VALUES
('11111111', 'Carlos', 'Mendoza', 'admin@idat.edu.pe', '123456', 1, 1),
('22222222', 'Laura', 'Torres', 'docente@idat.edu.pe', '123456', 1, 2),
('33333333', 'Mateo', 'Rojas', 'alumno@idat.edu.pe', '123456', 1, 3);

INSERT INTO docente (id_usuario, especialidad, grado_academico, telefono) VALUES
(2, 'Desarrollo Web y Frontend', 'Ingeniero de Sistemas', '987654321');

INSERT INTO alumno (id_usuario, dni_apoderado, telefono, fecha_nacimiento) VALUES
(3, '44444444', '912345678', '2004-05-15');

INSERT INTO matricula (id_alumno, id_seccion, fecha_matricula, estado) VALUES
(1, 1, '2026-03-01', 1);

INSERT INTO curso (id_seccion, nombre, descripcion, estado) VALUES
(1, 'Desarrollo de Interfaces 3', 'Angular, TypeScript, Formularios Reactivos y consumo de APIs REST', 1),
(1, 'Base de Datos Avanzada', 'Modelado relacional, consultas SQL y optimización', 1);

INSERT INTO asignacion_curso (id_docente, id_curso, estado) VALUES
(1, 1, 1);

INSERT INTO nota_curso (id_curso, id_alumno, nombre_evaluacion, calificacion, ponderacion) VALUES
(1, 1, 'Evaluación Continua 1', 16.50, 0.30),
(1, 1, 'Evaluación Continua 2', 18.00, 0.30);