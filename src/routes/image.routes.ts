import { Router } from 'express';
import { imageController } from '../container';

const router = Router();

/**
 * @route   GET /api/images/breed/:breed_id
 * @desc    Get images by breed ID
 * @access  Public
 */
router.get('/breed/:breed_id', imageController.getImagesByBreedId);

export default router;
