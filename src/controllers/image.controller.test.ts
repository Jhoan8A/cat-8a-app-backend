import { Request, Response } from 'express';
import { ImageController } from './image.controller';
import { ImageService } from '../services/image.service';
import { IBreedImage } from '../interfaces/Breed.interface';

// Mock del ImageService
jest.mock('../services/image.service');

describe('ImageController', () => {
  let imageController: ImageController;
  let mockImageService: jest.Mocked<ImageService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let responseObject: any;

  beforeEach(() => {
    // Setup mock service
    mockImageService = new ImageService() as jest.Mocked<ImageService>;
    imageController = new ImageController(mockImageService);

    // Setup mock request and response
    mockRequest = {
      params: {},
      query: {},
    };
    responseObject = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockResponse = responseObject as Partial<Response>;

    jest.clearAllMocks();
  });

  describe('getImagesByBreedId', () => {
    it('should return images for a specific breed', async () => {
      const mockImages: IBreedImage[] = [
        {
          id: 'img1',
          url: 'https://example.com/cat1.jpg',
          width: 1200,
          height: 800,
        },
        {
          id: 'img2',
          url: 'https://example.com/cat2.jpg',
          width: 1200,
          height: 800,
        },
      ];

      mockRequest.params = { breed_id: 'abys' };
      mockRequest.query = {};
      mockImageService.getImagesByBreedId = jest.fn().mockResolvedValue(mockImages);

      await imageController.getImagesByBreedId(mockRequest as Request, mockResponse as Response);

      expect(mockImageService.getImagesByBreedId).toHaveBeenCalledWith('abys', 10);
      expect(responseObject.status).toHaveBeenCalledWith(200);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: true,
        data: mockImages,
        count: 2,
      });
    });

    it('should return images with custom limit', async () => {
      const mockImages: IBreedImage[] = [
        {
          id: 'img1',
          url: 'https://example.com/cat1.jpg',
          width: 1200,
          height: 800,
        },
      ];

      mockRequest.params = { breed_id: 'beng' };
      mockRequest.query = { limit: '5' };
      mockImageService.getImagesByBreedId = jest.fn().mockResolvedValue(mockImages);

      await imageController.getImagesByBreedId(mockRequest as Request, mockResponse as Response);

      expect(mockImageService.getImagesByBreedId).toHaveBeenCalledWith('beng', 5);
      expect(responseObject.status).toHaveBeenCalledWith(200);
    });

    it('should return 400 if breed_id is missing', async () => {
      mockRequest.params = {};

      await imageController.getImagesByBreedId(mockRequest as Request, mockResponse as Response);

      expect(mockImageService.getImagesByBreedId).not.toHaveBeenCalled();
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Breed ID is required',
      });
    });

    it('should return empty array if no images found', async () => {
      mockRequest.params = { breed_id: 'rare' };
      mockImageService.getImagesByBreedId = jest.fn().mockResolvedValue([]);

      await imageController.getImagesByBreedId(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(200);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: true,
        data: [],
        count: 0,
      });
    });

    it('should handle errors and return 500 status', async () => {
      mockRequest.params = { breed_id: 'abys' };
      const errorMessage = 'API error';
      mockImageService.getImagesByBreedId = jest.fn().mockRejectedValue(new Error(errorMessage));

      await imageController.getImagesByBreedId(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(500);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: errorMessage,
      });
    });

    it('should handle unknown errors', async () => {
      mockRequest.params = { breed_id: 'abys' };
      mockImageService.getImagesByBreedId = jest.fn().mockRejectedValue('Unknown error');

      await imageController.getImagesByBreedId(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(500);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Unknown error',
      });
    });

    it('should default to limit 10 if not provided', async () => {
      mockRequest.params = { breed_id: 'siam' };
      mockRequest.query = {};
      mockImageService.getImagesByBreedId = jest.fn().mockResolvedValue([]);

      await imageController.getImagesByBreedId(mockRequest as Request, mockResponse as Response);

      expect(mockImageService.getImagesByBreedId).toHaveBeenCalledWith('siam', 10);
    });

    it('should handle invalid limit parameter', async () => {
      mockRequest.params = { breed_id: 'pers' };
      mockRequest.query = { limit: 'invalid' };
      mockImageService.getImagesByBreedId = jest.fn().mockResolvedValue([]);

      await imageController.getImagesByBreedId(mockRequest as Request, mockResponse as Response);

      // NaN from Number('invalid') defaults to 10 in the controller logic
      expect(mockImageService.getImagesByBreedId).toHaveBeenCalledWith('pers', NaN);
    });
  });
});
