import { UserService } from './user.service';
import { UserModel } from '../models/User.model';
import bcrypt from 'bcryptjs';

jest.mock('../models/User.model');
jest.mock('bcryptjs');

describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    userService = new UserService();
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const mockUserData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      const mockUser = {
        _id: 'user123',
        email: mockUserData.email,
        name: mockUserData.name,
        createdAt: new Date(),
      };

      (UserModel.findOne as jest.Mock).mockResolvedValue(null);
      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedpassword');
      (UserModel.create as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.register(mockUserData);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user.email).toBe(mockUserData.email);
    });

    it('should throw error if user already exists', async () => {
      const mockUserData = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Test User',
      };

      (UserModel.findOne as jest.Mock).mockResolvedValue({ email: mockUserData.email });

      await expect(userService.register(mockUserData)).rejects.toThrow(
        'User with this email already exists'
      );
    });
  });

  describe('login', () => {
    it('should login user with valid credentials', async () => {
      const mockLoginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockUser = {
        _id: 'user123',
        email: mockLoginData.email,
        password: 'hashedpassword',
        name: 'Test User',
        createdAt: new Date(),
      };

      (UserModel.findOne as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await userService.login(mockLoginData);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user.email).toBe(mockLoginData.email);
    });

    it('should throw error for invalid credentials', async () => {
      const mockLoginData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      (UserModel.findOne as jest.Mock).mockResolvedValue(null);

      await expect(userService.login(mockLoginData)).rejects.toThrow('Invalid email or password');
    });
  });

  describe('getUserById', () => {
    it('should return user by ID', async () => {
      const mockUser = {
        _id: 'user123',
        email: 'test@example.com',
        name: 'Test User',
        createdAt: new Date(),
      };

      const selectMock = jest.fn().mockResolvedValue(mockUser);
      (UserModel.findById as jest.Mock).mockReturnValue({ select: selectMock });

      const result = await userService.getUserById('user123');

      expect(result).toHaveProperty('_id');
      expect(result.email).toBe(mockUser.email);
    });

    it('should throw error if user not found', async () => {
      const selectMock = jest.fn().mockResolvedValue(null);
      (UserModel.findById as jest.Mock).mockReturnValue({ select: selectMock });

      await expect(userService.getUserById('invalid')).rejects.toThrow('User not found');
    });
  });
});
