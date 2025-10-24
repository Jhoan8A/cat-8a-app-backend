import { Request, Response } from 'express';
import { BreedController } from './breed.controller';
import { BreedService } from '../services/breed.service';
import { IBreed } from '../interfaces/Breed.interface';

// Mock del BreedService
jest.mock('../services/breed.service');

describe('BreedController', () => {
  let breedController: BreedController;
  let mockBreedService: jest.Mocked<BreedService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let responseObject: any;

  beforeEach(() => {
    // Setup mock service
    mockBreedService = new BreedService() as jest.Mocked<BreedService>;
    breedController = new BreedController(mockBreedService);

    // Setup mock request and response
    mockRequest = {};
    responseObject = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockResponse = responseObject as Partial<Response>;

    jest.clearAllMocks();
  });

  describe('getAllBreeds', () => {
    it('should return all breeds with success response', async () => {
      const mockBreeds: IBreed[] = [
        {
          id: 'abys',
          name: 'Abyssinian',
          origin: 'Egypt',
          temperament: 'Active, Energetic',
          description: 'The Abyssinian is easy to care for.',
          life_span: '14 - 15',
          weight: { imperial: '7 - 10', metric: '3 - 5' },
        },
        {
          id: 'aege',
          name: 'Aegean',
          origin: 'Greece',
          temperament: 'Affectionate, Social',
          description: 'Native to the Greek islands.',
          life_span: '9 - 12',
          weight: { imperial: '7 - 10', metric: '3 - 5' },
        },
      ];

      mockBreedService.getAllBreeds = jest.fn().mockResolvedValue(mockBreeds);

      await breedController.getAllBreeds(mockRequest as Request, mockResponse as Response);

      expect(mockBreedService.getAllBreeds).toHaveBeenCalledTimes(1);
      expect(responseObject.status).toHaveBeenCalledWith(200);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: true,
        data: mockBreeds,
        count: 2,
      });
    });

    it('should handle errors and return 500 status', async () => {
      const errorMessage = 'Network error';
      mockBreedService.getAllBreeds = jest.fn().mockRejectedValue(new Error(errorMessage));

      await breedController.getAllBreeds(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(500);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: errorMessage,
      });
    });

    it('should handle unknown errors', async () => {
      mockBreedService.getAllBreeds = jest.fn().mockRejectedValue('Unknown error');

      await breedController.getAllBreeds(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(500);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Unknown error',
      });
    });
  });

  describe('getBreedById', () => {
    it('should return a specific breed by ID', async () => {
      const mockBreed: IBreed = {
        id: 'abys',
        name: 'Abyssinian',
        origin: 'Egypt',
        temperament: 'Active, Energetic',
        description: 'The Abyssinian is easy to care for.',
        life_span: '14 - 15',
        weight: { imperial: '7 - 10', metric: '3 - 5' },
      };

      mockRequest.params = { breed_id: 'abys' };
      mockBreedService.getBreedById = jest.fn().mockResolvedValue(mockBreed);

      await breedController.getBreedById(mockRequest as Request, mockResponse as Response);

      expect(mockBreedService.getBreedById).toHaveBeenCalledWith('abys');
      expect(responseObject.status).toHaveBeenCalledWith(200);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: true,
        data: mockBreed,
      });
    });

    it('should return 400 if breed_id is missing', async () => {
      mockRequest.params = {};

      await breedController.getBreedById(mockRequest as Request, mockResponse as Response);

      expect(mockBreedService.getBreedById).not.toHaveBeenCalled();
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Breed ID is required',
      });
    });

    it('should return 404 if breed not found', async () => {
      mockRequest.params = { breed_id: 'invalid' };
      mockBreedService.getBreedById = jest
        .fn()
        .mockRejectedValue(new Error('Breed with ID "invalid" not found'));

      await breedController.getBreedById(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(404);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Breed with ID "invalid" not found',
      });
    });

    it('should return 500 for other errors', async () => {
      mockRequest.params = { breed_id: 'abys' };
      mockBreedService.getBreedById = jest.fn().mockRejectedValue(new Error('Database error'));

      await breedController.getBreedById(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(500);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Database error',
      });
    });
  });

  describe('searchBreeds', () => {
    it('should search breeds with query parameters', async () => {
      const mockBreeds: IBreed[] = [
        {
          id: 'beng',
          name: 'Bengal',
          origin: 'United States',
          temperament: 'Alert, Agile',
          description: 'Bengals are a lot of fun to live with.',
          life_span: '12 - 15',
          weight: { imperial: '6 - 12', metric: '3 - 7' },
        },
      ];

      mockRequest.query = { q: 'Bengal' };
      mockBreedService.searchBreeds = jest.fn().mockResolvedValue(mockBreeds);

      await breedController.searchBreeds(mockRequest as Request, mockResponse as Response);

      expect(mockBreedService.searchBreeds).toHaveBeenCalledWith({
        q: 'Bengal',
        attach_breed: undefined,
        limit: undefined,
        page: undefined,
      });
      expect(responseObject.status).toHaveBeenCalledWith(200);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: true,
        data: mockBreeds,
        count: 1,
      });
    });

    it('should handle search with multiple query parameters', async () => {
      mockRequest.query = {
        q: 'Persian',
        limit: '5',
        page: '1',
      };
      mockBreedService.searchBreeds = jest.fn().mockResolvedValue([]);

      await breedController.searchBreeds(mockRequest as Request, mockResponse as Response);

      expect(mockBreedService.searchBreeds).toHaveBeenCalledWith({
        q: 'Persian',
        attach_breed: undefined,
        limit: 5,
        page: 1,
      });
      expect(responseObject.status).toHaveBeenCalledWith(200);
    });

    it('should handle search errors', async () => {
      mockRequest.query = { q: 'test' };
      mockBreedService.searchBreeds = jest.fn().mockRejectedValue(new Error('Search failed'));

      await breedController.searchBreeds(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(500);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Search failed',
      });
    });
  });
});
