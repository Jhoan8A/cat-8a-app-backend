# Cat API Backend

Backend API para la aplicación de gestión de razas de gatos, construido con Node.js, Express, TypeScript y MongoDB.

## Tecnologías

- **Node.js** v20.17.0
- **Express.js** - Framework web
- **TypeScript** - Tipado estático
- **MongoDB** - Base de datos NoSQL
- **Mongoose** - ODM para MongoDB
- **JWT** - Autenticación
- **Bcrypt** - Encriptación de contraseñas
- **Jest** - Testing

##  Estructura del Proyecto

```
src/
├── config/          # Configuración de DB y entorno
├── controllers/     # Controladores (Breeds, Images, Users)
├── services/        # Lógica de negocio
├── models/          # Modelos de MongoDB
├── routes/          # Rutas de la API
├── middlewares/     # Middlewares (auth)
├── interfaces/      # Interfaces TypeScript
├── utils/           # Utilidades (JWT)
└── tests/           # Tests unitarios
```

## Instalación

```bash
npm install
```

## Configuración

1. Copia `.env.example` a `.env`
2. Configura las variables de entorno:

```env
PORT=3000
MONGODB_URI=tu-conexión-mongodb
CAT_API_KEY=tu-api-key
JWT_SECRET=tu-secreto-jwt
```

##  Ejecución

```bash
# Desarrollo
npm run dev

# Producción
npm run build
npm start

# Tests
npm test
```

## Endpoints

### Breeds (Razas)
- `GET /api/breeds` - Obtener todas las razas
- `GET /api/breeds/:breed_id` - Obtener raza específica
- `GET /api/breeds/search?q=bengal` - Buscar razas

### Images (Imágenes)
- `GET /api/images/breed/:breed_id` - Obtener imágenes por raza

### Users (Usuarios)
- `POST /api/users/register` - Registrar usuario
- `POST /api/users/login` - Login
- `GET /api/users/me` - Perfil (requiere auth)

## Testing

Incluye tests unitarios con Jest y cobertura de código:

```bash
npm test
npm run test:watch
```

## Arquitectura

Este proyecto sigue principios de **Clean Architecture** y **SOLID**:

- **Separación de capas**: Controllers, Services, Models
- **Inyección de dependencias**: Servicios desacoplados
- **Single Responsibility**: Cada clase tiene una única responsabilidad
- **Testeable**: Alta cobertura de tests
