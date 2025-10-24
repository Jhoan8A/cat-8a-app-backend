export interface IBreed {
  id: string;
  name: string;
  description: string;
  origin: string;
  temperament: string;
  life_span: string;
  weight: {
    imperial: string;
    metric: string;
  };
  wikipedia_url?: string;
  affection_level?: number;
  child_friendly?: number;
  dog_friendly?: number;
  energy_level?: number;
  grooming?: number;
  health_issues?: number;
  intelligence?: number;
  shedding_level?: number;
  social_needs?: number;
  stranger_friendly?: number;
  vocalisation?: number;
}

export interface IBreedImage {
  id: string;
  url: string;
  width: number;
  height: number;
  breeds?: IBreed[];
}

export interface IBreedSearchParams {
  q?: string;
  attach_breed?: number;
  limit?: number;
  page?: number;
}
