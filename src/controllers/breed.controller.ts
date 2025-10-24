import { Request, Response } from 'express';
import { BreedService } from '../services/breed.service';
import { IBreedSearchParams } from '../interfaces/Breed.interface';

export class BreedController {
  constructor(private breedService: BreedService) {
  }

  /**
   * GET /breeds
   * Get all cat breeds
   */
  getAllBreeds = async (req: Request, res: Response): Promise<void> => {
    try {
      const breeds = await this.breedService.getAllBreeds();
      res.status(200).json({
        success: true,
        data: breeds,
        count: breeds.length,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({
        success: false,
        error: errorMessage,
      });
    }
  };

  /**
   * GET /breeds/:breed_id
   * Get a specific breed by ID
   */
  getBreedById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { breed_id } = req.params;

      if (!breed_id) {
        res.status(400).json({
          success: false,
          error: 'Breed ID is required',
        });
        return;
      }

      const breed = await this.breedService.getBreedById(breed_id);
      res.status(200).json({
        success: true,
        data: breed,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('not found') ? 404 : 500;

      res.status(statusCode).json({
        success: false,
        error: errorMessage,
      });
    }
  };

  /**
   * GET /breeds/search
   * Search breeds by query parameters
   */
  searchBreeds = async (req: Request, res: Response): Promise<void> => {
    try {
      const searchParams: IBreedSearchParams = {
        q: req.query.q as string,
        attach_breed: req.query.attach_breed ? Number(req.query.attach_breed) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        page: req.query.page ? Number(req.query.page) : undefined,
      };

      const breeds = await this.breedService.searchBreeds(searchParams);
      res.status(200).json({
        success: true,
        data: breeds,
        count: breeds.length,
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
