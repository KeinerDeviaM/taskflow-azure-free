# TaskFlow Microservices Pro

Plataforma full stack profesional con microservicios:

- **api-gateway** (Nginx)
- **auth-service** (Spring Boot + JWT + refresh token)
- **task-service** (Spring Boot + PostgreSQL + dashboard)
- **frontend** (React + Vite + UI profesional)
- **postgres** (dos bases: `authdb` y `taskdb`)

## Arquitectura

```text
Frontend (5173) ---> API Gateway (8080)
                         |--> auth-service (8081)
                         |--> task-service (8082)
PostgreSQL (5432) <------|
```

## Ejecutar

```bash
docker compose up --build
```

## URLs

- Frontend: http://localhost:5173
- Gateway API: http://localhost:8080
- Swagger auth-service: http://localhost:8081/swagger-ui/index.html
- Swagger task-service: http://localhost:8082/swagger-ui/index.html

## Usuarios demo

- **ADMIN**
  - email: `admin@taskflow.local`
  - password: `Admin123*`

- **USER**
  - email: `user@taskflow.local`
  - password: `User123*`

## Estructura

```text
taskflow-microservices-pro/
  auth-service/
  task-service/
  api-gateway/
  frontend/
  postgres/
  postman/
  docker-compose.yml
```

## Variables importantes

La clave JWT está centralizada en `docker-compose.yml` con la variable:

```env
JWT_SECRET=taskflow-super-secret-key-change-me-2026
```

Si quieres cambiarla, hazlo en el compose para que ambos microservicios usen la misma.

## Qué incluye

### auth-service
- Login
- Refresh token con rotación
- Endpoint `/api/auth/me`
- Roles `ADMIN` y `USER`
- Seed automático de usuarios demo

### task-service
- CRUD de tareas
- Dashboard resumen
- Filtros por estado, prioridad y búsqueda
- Alcance por rol:
  - `ADMIN`: ve todo
  - `USER`: solo ve sus tareas

### frontend
- Login moderno
- Sidebar
- Dashboard con métricas
- Gestión de tareas
- Modal crear/editar
- Persistencia de sesión básica con refresh token

## Apagar

```bash
docker compose down
```

## Borrar volúmenes

```bash
docker compose down -v
```

## Nota

Este proyecto está pensado para levantarse por Docker, por eso **no necesitas Maven ni Node instalados localmente** si usas `docker compose up --build`.
