import { ImageService } from './image.service';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ImageService', () => {
  let imageService: ImageService;

  beforeEach(() => {
    imageService = new ImageService();
    jest.clearAllMocks();
  });

  describe('getImagesByBreedId', () => {
    it('should return images for a specific breed', async () => {
      const mockImages = [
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

      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockResolvedValue({ data: mockImages }),
      } as any);

      imageService = new ImageService();
      const result = await imageService.getImagesByBreedId('abys', 10);

      expect(result).toEqual(mockImages);
      expect(result).toHaveLength(2);
    });

    it('should handle errors when fetching images', async () => {
      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockRejectedValue(new Error('Network error')),
      } as any);

      imageService = new ImageService();

      await expect(imageService.getImagesByBreedId('abys')).rejects.toThrow(
        'Unknown error fetching images'
      );
    });

    it('should use default limit of 10 if not provided', async () => {
      const mockImages: any[] = [];
      const mockGet = jest.fn().mockResolvedValue({ data: mockImages });

      mockedAxios.create.mockReturnValue({
        get: mockGet,
      } as any);

      imageService = new ImageService();
      await imageService.getImagesByBreedId('abys');

      expect(mockGet).toHaveBeenCalledWith('/images/search', {
        params: {
          breed_ids: 'abys',
          limit: 10,
        },
      });
    });
  });
});
