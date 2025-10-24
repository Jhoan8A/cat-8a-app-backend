import axios, { AxiosInstance } from 'axios';
import { config } from '../config/environment';
import { IBreedImage } from '../interfaces/Breed.interface';

export class ImageService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: config.catApiUrl,
      headers: {
        'x-api-key': config.catApiKey,
      },
    });
  }

  /**
   * Get images by breed ID
   * @param breedId - The breed ID to get images for
   * @param limit - Number of images to retrieve (default: 10)
   * @returns Promise with array of images
   */
  async getImagesByBreedId(breedId: string, limit: number = 10): Promise<IBreedImage[]> {
    try {
      const response = await this.axiosInstance.get<IBreedImage[]>('/images/search', {
        params: {
          breed_ids: breedId,
          limit,
        },
      });

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Error fetching images for breed: ${error.message}`);
      }
      throw new Error('Unknown error fetching images');
    }
  }
}
