# 🐳 Docker Setup - Cat Breeds API Backend

Este documento explica cómo ejecutar el backend de Cat Breeds API usando Docker.

## 📋 Tabla de Contenidos

- [Prerrequisitos](#prerrequisitos)
- [Construcción de la Imagen](#construcción-de-la-imagen)
- [Ejecución con Docker](#ejecución-con-docker)
- [Ejecución con Docker Compose](#ejecución-con-docker-compose)
- [Variables de Entorno](#variables-de-entorno)
- [Verificación](#verificación)
- [Comandos Útiles](#comandos-útiles)
- [Arquitectura Multi-Stage](#arquitectura-multi-stage)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerrequisitos

- **Docker**: versión 20.10 o superior
- **Docker Compose**: versión 2.0 o superior (opcional)

Verificar instalación:
```bash
docker --version
docker-compose --version
```

## 🏗️ Construcción de la Imagen

### Opción 1: Build Simple

```bash
docker build -t cat-backend:latest .
```

### Opción 2: Build con Nombre Personalizado

```bash
docker build -t cat-api-backend:v1.0.0 .
```

La imagen resultante tendrá aproximadamente **156MB** gracias al multi-stage build.

## 🚀 Ejecución con Docker

### Paso 1: Crear Red Docker

Crea una red para que el backend y MongoDB puedan comunicarse:

```bash
docker network create cat-network
```

### Paso 2: Ejecutar MongoDB

```bash
docker run -d \
  --name cat-mongodb \
  --network cat-network \
  -p 27017:27017 \
  -e MONGO_INITDB_DATABASE=cat-api \
  -v cat-mongo-data:/data/db \
  mongo:7
```

**Explicación de parámetros:**
- `-d`: Ejecuta en modo detached (background)
- `--name`: Nombre del contenedor
- `--network`: Red Docker para comunicación
- `-p 27017:27017`: Mapeo de puertos (host:container)
- `-e MONGO_INITDB_DATABASE`: Base de datos inicial
- `-v cat-mongo-data:/data/db`: Volumen para persistencia

### Paso 3: Ejecutar Backend

```bash
docker run -d \
  --name cat-backend-container \
  --network cat-network \
  -p 3000:3000 \
  -e PORT=3000 \
  -e MONGODB_URI=mongodb://cat-mongodb:27017/cat-api \
  -e CAT_API_KEY=your_cat_api_key_here \
  -e CAT_API_URL=https://api.thecatapi.com/v1 \
  -e JWT_SECRET=your-super-secret-jwt-key \
  -e NODE_ENV=production \
  cat-backend:latest
```

**⚠️ Importante:** Reemplaza `your_cat_api_key_here` con tu API key real de [The Cat API](https://thecatapi.com/).

## 🐳 Ejecución con Docker Compose

### Archivo docker-compose.yml

Crea un archivo `docker-compose.yml` en la raíz del proyecto:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:7
    container_name: cat-mongodb
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_DATABASE=cat-api
    volumes:
      - cat-mongo-data:/data/db
    networks:
      - cat-network
    healthcheck:
      test: echo 'db.runCommand("ping").ok' | mongosh localhost:27017/cat-api --quiet
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: cat-backend-container
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - MONGODB_URI=mongodb://mongodb:27017/cat-api
      - CAT_API_KEY=${CAT_API_KEY}
      - CAT_API_URL=https://api.thecatapi.com/v1
      - JWT_SECRET=${JWT_SECRET}
      - NODE_ENV=production
    depends_on:
      mongodb:
        condition: service_healthy
    networks:
      - cat-network
    restart: unless-stopped

volumes:
  cat-mongo-data:

networks:
  cat-network:
    driver: bridge
```

### Archivo .env para Docker Compose

Crea un archivo `.env` en la raíz:

```env
CAT_API_KEY=your_cat_api_key_here
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### Ejecutar con Docker Compose

```bash
# Construir y ejecutar
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v
```

## 🔐 Variables de Entorno

| Variable | Descripción | Requerida | Default |
|----------|-------------|-----------|---------|
| `PORT` | Puerto del servidor | Sí | 3000 |
| `MONGODB_URI` | URI de conexión MongoDB | Sí | - |
| `CAT_API_KEY` | API Key de The Cat API | Sí | - |
| `CAT_API_URL` | URL base de The Cat API | Sí | https://api.thecatapi.com/v1 |
| `JWT_SECRET` | Secreto para JWT | Sí | - |
| `NODE_ENV` | Entorno de ejecución | No | development |

### Obtener Cat API Key

1. Visita [The Cat API](https://thecatapi.com/)
2. Regístrate para obtener una API key gratuita
3. Usa la key en la variable `CAT_API_KEY`

## ✅ Verificación

### 1. Verificar que los contenedores están corriendo

```bash
docker ps
```

Deberías ver dos contenedores:
- `cat-backend-container`
- `cat-mongodb`

### 2. Ver logs del backend

```bash
docker logs cat-backend-container
```

Salida esperada:
```
MongoDB connected successfully
Server running on port 3000
Environment: production
Health check: http://localhost:3000/health
```

### 3. Probar Health Check

```bash
curl http://localhost:3000/health
```

Respuesta esperada:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-10-24T19:40:00.407Z"
}
```

### 4. Probar API de Breeds

```bash
curl http://localhost:3000/api/breeds | jq .
```

### 5. Probar Registro de Usuario

```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test User"}'
```

## 📊 Comandos Útiles

### Ver logs en tiempo real

```bash
docker logs -f cat-backend-container
```

### Ver estadísticas de recursos

```bash
docker stats cat-backend-container
```

Resultado típico:
```
CONTAINER ID   NAME                    CPU %     MEM USAGE / LIMIT    MEM %
ec4cf2b42eb3   cat-backend-container   0.22%     50.32MiB / 10.2GiB   0.48%
```

### Ejecutar comandos dentro del contenedor

```bash
# Shell interactivo
docker exec -it cat-backend-container sh

# Ver variables de entorno
docker exec cat-backend-container env

# Ver procesos
docker exec cat-backend-container ps aux
```

### Inspeccionar la imagen

```bash
docker inspect cat-backend:latest
```

### Ver capas de la imagen

```bash
docker history cat-backend:latest
```

## 🏛️ Arquitectura Multi-Stage

El Dockerfile utiliza **multi-stage build** para optimizar el tamaño:

```dockerfile
# Stage 1: Build (node_modules + compilación TypeScript)
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production (solo dependencias de producción)
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=build /app/dist ./dist
CMD ["node", "dist/index.js"]
```

**Beneficios:**
- ✅ Imagen final: **156MB** (vs ~800MB sin multi-stage)
- ✅ Solo incluye dependencias de producción
- ✅ No incluye código TypeScript fuente
- ✅ Más segura y rápida de desplegar

## 🧹 Limpieza

### Detener contenedores

```bash
docker stop cat-backend-container cat-mongodb
```

### Eliminar contenedores

```bash
docker rm cat-backend-container cat-mongodb
```

### Eliminar red

```bash
docker network rm cat-network
```

### Eliminar volumen (⚠️ perderás los datos)

```bash
docker volume rm cat-mongo-data
```

### Eliminar imagen

```bash
docker rmi cat-backend:latest
```

### Limpieza completa

```bash
# Detener y eliminar todo
docker stop cat-backend-container cat-mongodb
docker rm cat-backend-container cat-mongodb
docker network rm cat-network
docker volume rm cat-mongo-data
docker rmi cat-backend:latest

# O con Docker Compose
docker-compose down -v --rmi all
```

## 🔍 Troubleshooting

### El backend no puede conectarse a MongoDB

**Problema:** `MongoServerError: getaddrinfo ENOTFOUND`

**Solución:** Verifica que:
1. MongoDB esté corriendo: `docker ps | grep mongo`
2. Ambos contenedores estén en la misma red: `docker network inspect cat-network`
3. La URI use el nombre del contenedor: `mongodb://cat-mongodb:27017/cat-api`

### Puerto 3000 ya está en uso

**Problema:** `Error: listen EADDRINUSE: address already in use :::3000`

**Solución:**
```bash
# Opción 1: Detener el proceso que usa el puerto
lsof -ti:3000 | xargs kill -9

# Opción 2: Usar otro puerto
docker run -p 3001:3000 ...
```

### Imagen muy grande

**Problema:** La imagen pesa más de 500MB

**Solución:** Verifica que:
1. Estés usando el Dockerfile correcto con multi-stage build
2. El `.dockerignore` excluya `node_modules` y `dist`
3. Limpies la caché: `docker builder prune`

### Variables de entorno no funcionan

**Problema:** El backend no lee las variables de entorno

**Solución:**
```bash
# Verificar variables dentro del contenedor
docker exec cat-backend-container env

# O iniciar con archivo .env
docker run --env-file .env cat-backend:latest
```

### MongoDB pierde datos al reiniciar

**Problema:** Los datos no persisten entre reinicios

**Solución:** Usa volúmenes:
```bash
docker run -v cat-mongo-data:/data/db mongo:7
```

## 📝 Notas Adicionales

### Puertos Expuestos

- **Backend:** 3000
- **MongoDB:** 27017

### Seguridad

⚠️ **IMPORTANTE para producción:**

1. **Nunca** uses valores por defecto para `JWT_SECRET`
2. **Nunca** expongas MongoDB directamente (`-p 27017:27017`)
3. Usa **Docker secrets** para información sensible
4. Implementa **rate limiting** en el backend
5. Usa **HTTPS** con un reverse proxy (nginx/traefik)

### Performance

Para mejorar el rendimiento en producción:

```dockerfile
# Agregar al Dockerfile
ENV NODE_ENV=production
ENV NODE_OPTIONS=--max-old-space-size=2048
```

## 📚 Recursos

- [Docker Documentation](https://docs.docker.com/)
- [Node.js Docker Best Practices](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)
- [MongoDB Docker Hub](https://hub.docker.com/_mongo)
- [The Cat API Documentation](https://developers.thecatapi.com/)

## 🤝 Soporte

Si tienes problemas:
1. Revisa los logs: `docker logs cat-backend-container`
2. Verifica la documentación principal del proyecto
3. Consulta la sección de Troubleshooting

---

**Desarrollado con 🐱 para el proyecto Cat Breeds API**
