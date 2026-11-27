# Sistema de Gestion Academica - Campus IDAT

Aplicacion web SPA para la gestion centralizada de usuarios, secciones, cursos, matriculas y calificaciones con autenticacion JWT y control de acceso por roles (ADMIN, DOCENTE, ALUMNO).

## Estructura del Repositorio
- bd_gestion_academica.sql: Script de base de datos MySQL y datos iniciales.
- gestion_campus/: Backend API REST en Java 21, Spring Boot, Spring Security (JWT) y Spring Data JPA.
- gestion-campus-front/: Frontend SPA en Angular, TypeScript, Reactive Forms, Guards e Interceptores HTTP.

## Instalacion y Ejecucion
1. Base de Datos: Ejecutar bd_gestion_academica.sql en MySQL Workbench.
2. Backend: Abrir gestion_campus en IntelliJ IDEA, configurar application.properties y ejecutar GestionCampusApplication (puerto 8080).
3. Frontend: Entrar a gestion-campus-front, ejecutar npm install y luego ng serve (puerto 4200).

## Credenciales de Prueba
- Administrador: admin@idat.edu.pe / 123456
- Docente: docente@idat.edu.pe / 123456
- Alumno: alumno@idat.edu.pe / 123456
