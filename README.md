# Sistema de Gestión Académica - Campus IDAT

Aplicación web SPA para la gestión centralizada de usuarios,
secciones, cursos, matrículas y calificaciones, con autenticación
JWT y control de acceso por roles (ADMIN, DOCENTE, ALUMNO).

## 1. Tecnologías utilizadas

### Frontend
- Angular
- TypeScript
- Reactive Forms
- Guards
- Interceptores HTTP
- Lazy Loading
- Vitest

### Backend
- Java
- Spring Boot
- Spring Security
- JWT
- Spring Data JPA
- Hibernate
- Maven
- JUnit y Mockito

### Base de datos
- MySQL

### Control de versiones
- Git
- GitHub

## 2. Estructura del repositorio

- `bd_gestion_academica.sql`: Script de base de datos MySQL
  y datos iniciales.
- `gestion_campus/`: Backend API REST.
- `gestion-campus-front/`: Frontend SPA en Angular.
- `README.md`: Documentación general del proyecto.

## 3. Requisitos previos

- JDK compatible con la configuración del pom.xml.
- Node.js y npm compatibles con la versión de Angular.
- MySQL Server.
- MySQL Workbench.
- Git.
- Visual Studio Code o IntelliJ IDEA.

## 4. Configuración de la base de datos

1. Iniciar el servicio de MySQL.
2. Abrir MySQL Workbench.
3. Ejecutar el script `bd_gestion_academica.sql`.
4. Verificar que exista la base de datos
   `bd_gestion_academica`.

## 5. Configuración de seguridad del backend

Las credenciales de la base de datos y la clave secreta JWT
se administran mediante variables de entorno para evitar
su exposición directa en el código fuente.

| Variable | Descripción |
|---|---|
| DB_PASSWORD | Contraseña de MySQL. Obligatoria. |
| JWT_SECRET | Clave secreta JWT. Obligatoria. |
| DB_USERNAME | Usuario de MySQL. Por defecto: root. |
| DB_URL | URL de conexión JDBC. Opcional. |
| JWT_EXPIRATION_MS | Duración del token. Por defecto: 86400000 ms. |

### Configuración en Windows mediante PowerShell

Desde la raíz del repositorio, ingresar al backend:

```powershell
cd gestion_campus
```

Configurar la contraseña de MySQL:

```powershell
$env:DB_PASSWORD = Read-Host "Contraseña de MySQL"
```

Ingresar la contraseña correspondiente a la instalación
local de MySQL.

Generar una clave secreta JWT aleatoria:

```powershell
$bytes = New-Object byte[] 64
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
```

Verificar que las variables estén configuradas:

```powershell
Test-Path Env:DB_PASSWORD
Test-Path Env:JWT_SECRET
```

Ambos comandos deben devolver `True`.

**Importante:** estas variables son temporales y permanecen
disponibles durante la sesión actual de PowerShell.
No se deben publicar contraseñas ni claves secretas en GitHub.

Al generar una nueva clave JWT, los tokens anteriores
dejarán de ser válidos.

## 6. Ejecución del backend

Después de configurar las variables de entorno, ejecutar
en la misma terminal:

```powershell
.\mvnw.cmd spring-boot:run
```

El backend estará disponible en:

http://localhost:8080

Si se utiliza IntelliJ IDEA, configurar las variables
DB_PASSWORD y JWT_SECRET en la configuración de ejecución
de GestionCampusApplication.

## 7. Ejecución del frontend

Abrir una nueva terminal desde la raíz del repositorio:

```powershell
cd gestion-campus-front
npm install
npm start
```

La aplicación estará disponible en:

http://localhost:4200

## 8. Credenciales de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@idat.edu.pe | 123456 |
| Docente | docente@idat.edu.pe | 123456 |
| Alumno | alumno@idat.edu.pe | 123456 |

Estas credenciales son exclusivamente para pruebas
y demostraciones en un entorno local.

## 9. Pruebas automatizadas

### Frontend

Desde la carpeta `gestion-campus-front`:

```powershell
npm test -- --watch=false
```

Resultado de la última validación:

- 5 archivos de pruebas ejecutados.
- 7 pruebas aprobadas.
- 0 pruebas fallidas.

### Backend

Desde la carpeta `gestion_campus`, con MySQL activo
y las variables de entorno configuradas:

```powershell
.\mvnw.cmd test
```

Resultado de la última validación:

- 2 pruebas ejecutadas.
- 2 pruebas aprobadas.
- 0 fallos.
- 0 errores.

## 10. Compilación y empaquetado

### Frontend

```powershell
npm run build
```

Los archivos compilados se generan en la carpeta `dist/`.

### Backend

```powershell
.\mvnw.cmd clean package
```

El archivo JAR ejecutable se genera en la carpeta `target/`.

## 11. Mejoras técnicas implementadas

### Arquitectura y rendimiento

- Modularización de rutas administrativas y académicas.
- Implementación de Lazy Loading.
- Mejoras en el componente de gestión de usuarios.
- Corrección de la configuración de TypeScript.
- Ajuste de los presupuestos de tamaño de estilos CSS.

### Seguridad

- Autenticación mediante JWT.
- Control de acceso basado en roles.
- Externalización de las credenciales de MySQL.
- Externalización de la clave secreta JWT.
- Eliminación de credenciales directas del archivo
  application.properties.

### Calidad del software

- Validación mediante pruebas automatizadas.
- Compilación exitosa del frontend.
- Empaquetado exitoso del backend.
- Verificación de la conexión con MySQL.
- Organización y mantenibilidad del código.

### Trabajo colaborativo

- Control de versiones mediante Git y GitHub.
- Desarrollo de mejoras en ramas independientes.
- Integración de cambios mediante Pull Requests.
- Revisión de código entre integrantes del equipo.

## 12. Contexto académico

Proyecto académico orientado a la aplicación de buenas
prácticas de desarrollo de software, arquitectura web,
seguridad, persistencia de datos, pruebas automatizadas
y trabajo colaborativo.