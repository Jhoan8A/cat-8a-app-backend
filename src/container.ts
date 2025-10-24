/**
 * Dependency Injection Container
 *
 * Este archivo centraliza la creación e inyección de dependencias.
 * Beneficios:
 * - Singleton: cada servicio se instancia una sola vez
 * - Separación de responsabilidades: routes solo definen rutas
 * - Fácil testing: puedes reemplazar servicios con mocks
 * - Mantenibilidad: todas las dependencias en un solo lugar
 */

import { BreedService } from './services/breed.service';
import { ImageService } from './services/image.service';
import { UserService } from './services/user.service';
import { BreedController } from './controllers/breed.controller';
import { ImageController } from './controllers/image.controller';
import { UserController } from './controllers/user.controller';

// ============================================
// SERVICES (Singleton Pattern)
// ============================================
// Cada servicio se instancia una sola vez y se reutiliza

const breedService = new BreedService();
const imageService = new ImageService();
const userService = new UserService();

// ============================================
// CONTROLLERS (Dependency Injection)
// ============================================
// Los servicios se inyectan en los controllers

export const breedController = new BreedController(breedService);
export const imageController = new ImageController(imageService);
export const userController = new UserController(userService);
