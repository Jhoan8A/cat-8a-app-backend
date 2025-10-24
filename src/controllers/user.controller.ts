import { Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { ILoginRequest, IRegisterRequest } from '../interfaces/User.interface';

export class UserController {
  constructor(private userService: UserService) {
  }

  /**
   * POST /users/register
   * Register a new user
   */
  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const registerData: IRegisterRequest = req.body;

      // Validation
      if (!registerData.email || !registerData.password || !registerData.name) {
        res.status(400).json({
          success: false,
          error: 'Email, password, and name are required',
        });
        return;
      }

      if (registerData.password.length < 6) {
        res.status(400).json({
          success: false,
          error: 'Password must be at least 6 characters long',
        });
        return;
      }

      const result = await this.userService.register(registerData);

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('already exists') ? 409 : 500;

      res.status(statusCode).json({
        success: false,
        error: errorMessage,
      });
    }
  };

  /**
   * POST /users/login
   * Login user
   */
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const loginData: ILoginRequest = req.body;

      if (!loginData.email || !loginData.password) {
        res.status(400).json({
          success: false,
          error: 'Email and password are required',
        });
        return;
      }

      const result = await this.userService.login(loginData);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('Invalid') ? 401 : 500;

      res.status(statusCode).json({
        success: false,
        error: errorMessage,
      });
    }
  };

  /**
   * GET /users/me
   * Get current user profile
   */
  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'Not authenticated',
        });
        return;
      }

      const user = await this.userService.getUserById(userId);

      res.status(200).json({
        success: true,
        data: user,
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
