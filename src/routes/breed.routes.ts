import { Router } from 'express';
import { breedController } from '../container';

const router = Router();

/**
 * @route   GET /api/breeds/search
 * @desc    Search breeds by query
 * @access  Public
 */
router.get('/search', breedController.searchBreeds);

/**
 * @route   GET /api/breeds/:breed_id
 * @desc    Get breed by ID
 * @access  Public
 */
router.get('/:breed_id', breedController.getBreedById);

/**
 * @route   GET /api/breeds
 * @desc    Get all breeds
 * @access  Public
 */
router.get('/', breedController.getAllBreeds);

export default router;
