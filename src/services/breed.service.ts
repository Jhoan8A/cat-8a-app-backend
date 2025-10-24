import axios, { AxiosInstance } from 'axios';
import { config } from '../config/environment';
import { IBreed, IBreedSearchParams } from '../interfaces/Breed.interface';

export class BreedService {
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
   * Get all cat breeds
   * @returns Promise with array of breeds
   */
  async getAllBreeds(): Promise<IBreed[]> {
    try {
      const response = await this.axiosInstance.get<IBreed[]>('/breeds');
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Error fetching breeds: ${error.message}`);
      }
      throw new Error('Unknown error fetching breeds');
    }
  }

  /**
   * Get a specific breed by ID
   * @param breedId - The breed ID to search for
   * @returns Promise with the breed data
   */
  async getBreedById(breedId: string): Promise<IBreed> {
    try {
      const response = await this.axiosInstance.get<IBreed>(`/breeds/${breedId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Breed with ID "${breedId}" not found`);
        }
        throw new Error(`Error fetching breed: ${error.message}`);
      }
      throw new Error('Unknown error fetching breed');
    }
  }

  /**
   * Search breeds by query parameters
   * @param params - Search parameters
   * @returns Promise with array of matching breeds
   */
  async searchBreeds(params: IBreedSearchParams): Promise<IBreed[]> {
    try {
      const response = await this.axiosInstance.get<IBreed[]>('/breeds/search', {
        params,
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Error searching breeds: ${error.message}`);
      }
      throw new Error('Unknown error searching breeds');
    }
  }
}
