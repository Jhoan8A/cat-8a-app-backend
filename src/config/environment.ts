import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/cat-api',
  catApiKey: process.env.CAT_API_KEY || '',
  catApiUrl: process.env.CAT_API_URL || 'https://api.thecatapi.com/v1',
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  nodeEnv: process.env.NODE_ENV || 'development',
};
