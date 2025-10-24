import { Request, Response } from 'express';
import { ImageService } from '../services/image.service';

export class ImageController {
  constructor(private imageService: ImageService) {
  }

  /**
   * GET /images/breed/:breed_id
   * Get images by breed ID
   */
  getImagesByBreedId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { breed_id } = req.params;
      const limit = req.query.limit ? Number(req.query.limit) : 10;

      if (!breed_id) {
        res.status(400).json({
          success: false,
          error: 'Breed ID is required',
        });
        return;
      }

      const images = await this.imageService.getImagesByBreedId(breed_id, limit);

      res.status(200).json({
        success: true,
        data: images,
        count: images.length,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({
        success: false,
        error: errorMessage,
      });
    }
  };
}
