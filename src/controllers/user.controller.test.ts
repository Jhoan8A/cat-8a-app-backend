import { Request, Response } from 'express';
import { UserController } from './user.controller';
import { UserService } from '../services/user.service';
import { IAuthResponse, IUserResponse } from '../interfaces/User.interface';

// Mock del UserService
jest.mock('../services/user.service');

describe('UserController', () => {
  let userController: UserController;
  let mockUserService: jest.Mocked<UserService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let responseObject: any;

  beforeEach(() => {
    // Setup mock service
    mockUserService = new UserService() as jest.Mocked<UserService>;
    userController = new UserController(mockUserService);

    // Setup mock request and response
    mockRequest = {
      body: {},
    };
    responseObject = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockResponse = responseObject as Partial<Response>;

    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const mockRegisterData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      const mockAuthResponse: IAuthResponse = {
        user: {
          _id: 'user123',
          email: mockRegisterData.email,
          name: mockRegisterData.name,
          createdAt: new Date(),
        },
        token: 'mock-jwt-token',
      };

      mockRequest.body = mockRegisterData;
      mockUserService.register = jest.fn().mockResolvedValue(mockAuthResponse);

      await userController.register(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.register).toHaveBeenCalledWith(mockRegisterData);
      expect(responseObject.status).toHaveBeenCalledWith(201);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: true,
        data: mockAuthResponse,
      });
    });

    it('should return 400 if email is missing', async () => {
      mockRequest.body = {
        password: 'password123',
        name: 'Test User',
      };

      await userController.register(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.register).not.toHaveBeenCalled();
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Email, password, and name are required',
      });
    });

    it('should return 400 if password is missing', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        name: 'Test User',
      };

      await userController.register(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.register).not.toHaveBeenCalled();
      expect(responseObject.status).toHaveBeenCalledWith(400);
    });

    it('should return 400 if name is missing', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: 'password123',
      };

      await userController.register(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.register).not.toHaveBeenCalled();
      expect(responseObject.status).toHaveBeenCalledWith(400);
    });

    it('should return 400 if password is less than 6 characters', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: '12345',
        name: 'Test User',
      };

      await userController.register(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.register).not.toHaveBeenCalled();
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Password must be at least 6 characters long',
      });
    });

    it('should return 409 if user already exists', async () => {
      mockRequest.body = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Test User',
      };

      mockUserService.register = jest
        .fn()
        .mockRejectedValue(new Error('User with this email already exists'));

      await userController.register(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(409);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'User with this email already exists',
      });
    });

    it('should return 500 for other errors', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      mockUserService.register = jest.fn().mockRejectedValue(new Error('Database error'));

      await userController.register(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(500);
    });
  });

  describe('login', () => {
    it('should login user with valid credentials', async () => {
      const mockLoginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockAuthResponse: IAuthResponse = {
        user: {
          _id: 'user123',
          email: mockLoginData.email,
          name: 'Test User',
          createdAt: new Date(),
        },
        token: 'mock-jwt-token',
      };

      mockRequest.body = mockLoginData;
      mockUserService.login = jest.fn().mockResolvedValue(mockAuthResponse);

      await userController.login(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.login).toHaveBeenCalledWith(mockLoginData);
      expect(responseObject.status).toHaveBeenCalledWith(200);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: true,
        data: mockAuthResponse,
      });
    });

    it('should return 400 if email is missing', async () => {
      mockRequest.body = {
        password: 'password123',
      };

      await userController.login(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.login).not.toHaveBeenCalled();
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Email and password are required',
      });
    });

    it('should return 400 if password is missing', async () => {
      mockRequest.body = {
        email: 'test@example.com',
      };

      await userController.login(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.login).not.toHaveBeenCalled();
      expect(responseObject.status).toHaveBeenCalledWith(400);
    });

    it('should return 401 for invalid credentials', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      mockUserService.login = jest.fn().mockRejectedValue(new Error('Invalid email or password'));

      await userController.login(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid email or password',
      });
    });

    it('should return 500 for other errors', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: 'password123',
      };

      mockUserService.login = jest.fn().mockRejectedValue(new Error('Database error'));

      await userController.login(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getProfile', () => {
    it('should return user profile for authenticated user', async () => {
      const mockUser: IUserResponse = {
        _id: 'user123',
        email: 'test@example.com',
        name: 'Test User',
        createdAt: new Date(),
      };

      (mockRequest as any).userId = 'user123';
      mockUserService.getUserById = jest.fn().mockResolvedValue(mockUser);

      await userController.getProfile(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.getUserById).toHaveBeenCalledWith('user123');
      expect(responseObject.status).toHaveBeenCalledWith(200);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: true,
        data: mockUser,
      });
    });

    it('should return 401 if userId is not present', async () => {
      (mockRequest as any).userId = undefined;

      await userController.getProfile(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.getUserById).not.toHaveBeenCalled();
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'Not authenticated',
      });
    });

    it('should return 500 if user not found', async () => {
      (mockRequest as any).userId = 'invalid';
      mockUserService.getUserById = jest.fn().mockRejectedValue(new Error('User not found'));

      await userController.getProfile(mockRequest as Request, mockResponse as Response);

      expect(responseObject.status).toHaveBeenCalledWith(500);
      expect(responseObject.json).toHaveBeenCalledWith({
        success: false,
        error: 'User not found',
      });
    });
  });
});
