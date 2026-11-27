# Gestión Campus

SPA Angular para gestión académica, conectada a la API Spring Boot en
`http://localhost:8080/api`.

## Inicio local

1. Inicia el backend Spring Boot y confirma que responde en el puerto `8080`.
2. Desde la carpeta del frontend, instala dependencias si es la primera vez:
   ```sh
   npm install
   ```
3. Inicia Angular:
   ```sh
   npm start
   ```
4. Abre `http://localhost:4200/`.

El login usa `POST /api/auth/login` y guarda el JWT en `localStorage`. Las rutas
del dashboard y las opciones de navegación se limitan según el rol devuelto por
la API.

## Pruebas

```sh
npm test -- --watch=false
npm run build
```
