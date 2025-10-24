import bcrypt from 'bcryptjs';
import { UserModel, IUserDocument } from '../models/User.model';
import { ILoginRequest, IRegisterRequest, IAuthResponse, IUserResponse } from '../interfaces/User.interface';
import { generateToken } from '../utils/jwt.util';

export class UserService {
  /**
   * Register a new user
   * @param userData - User registration data
   * @returns Promise with user data and token
   */
  async register(userData: IRegisterRequest): Promise<IAuthResponse> {
    try {

      const existingUser = await UserModel.findOne({ email: userData.email });
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);

      const user: IUserDocument = await UserModel.create({
        email: userData.email,
        password: hashedPassword,
        name: userData.name,
      });

    
      const token = generateToken(user._id.toString());

      const userResponse: IUserResponse = {
        _id: user._id.toString(),
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      };

      return {
        user: userResponse,
        token,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Error registering user');
    }
  }

  /**
   * Login user
   * @param loginData - User login credentials
   * @returns Promise with user data and token
   */
  async login(loginData: ILoginRequest): Promise<IAuthResponse> {
    try {
     
      const user: IUserDocument | null = await UserModel.findOne({ email: loginData.email });
      if (!user) {
        throw new Error('Invalid email or password');
      }

  
      const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

  
      const token = generateToken(user._id.toString());

      const userResponse: IUserResponse = {
        _id: user._id.toString(),
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      };

      return {
        user: userResponse,
        token,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Error logging in');
    }
  }

  /**
   * Get user by ID
   * @param userId - User ID
   * @returns Promise with user data
   */
  async getUserById(userId: string): Promise<IUserResponse> {
    try {
      const user: IUserDocument | null = await UserModel.findById(userId).select('-password');
      if (!user) {
        throw new Error('User not found');
      }

      return {
        _id: user._id.toString(),
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Error fetching user');
    }
  }
}
