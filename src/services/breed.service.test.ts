import { BreedService } from './breed.service';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('BreedService', () => {
  let breedService: BreedService;

  beforeEach(() => {
    breedService = new BreedService();
    jest.clearAllMocks();
  });

  describe('getAllBreeds', () => {
    it('should return all breeds successfully', async () => {
      const mockBreeds = [
        { id: 'abys', name: 'Abyssinian', origin: 'Egypt' },
        { id: 'aege', name: 'Aegean', origin: 'Greece' },
      ];

      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockResolvedValue({ data: mockBreeds }),
      } as any);

      breedService = new BreedService();
      const result = await breedService.getAllBreeds();

      expect(result).toEqual(mockBreeds);
      expect(result).toHaveLength(2);
    });

    it('should handle errors when fetching breeds', async () => {
      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockRejectedValue(new Error('Network error')),
      } as any);

      breedService = new BreedService();

      await expect(breedService.getAllBreeds()).rejects.toThrow('Unknown error fetching breeds');
    });
  });

  describe('getBreedById', () => {
    it('should return a specific breed by ID', async () => {
      const mockBreed = { id: 'abys', name: 'Abyssinian', origin: 'Egypt' };

      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockResolvedValue({ data: mockBreed }),
      } as any);

      breedService = new BreedService();
      const result = await breedService.getBreedById('abys');

      expect(result).toEqual(mockBreed);
      expect(result.id).toBe('abys');
    });

    it('should throw error for non-existent breed', async () => {
      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockRejectedValue({
          response: { status: 404 },
          isAxiosError: true,
        }),
      } as any);

      breedService = new BreedService();

      await expect(breedService.getBreedById('invalid')).rejects.toThrow();
    });
  });

  describe('searchBreeds', () => {
    it('should search breeds with query parameters', async () => {
      const mockBreeds = [{ id: 'beng', name: 'Bengal', origin: 'United States' }];

      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockResolvedValue({ data: mockBreeds }),
      } as any);

      breedService = new BreedService();
      const result = await breedService.searchBreeds({ q: 'Bengal' });

      expect(result).toEqual(mockBreeds);
      expect(result).toHaveLength(1);
    });
  });
});
