import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserDocument } from './users/models/user.schema';
import type { Response } from 'express';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockUser = {
    _id: { toHexString: () => 'user-123' },
    email: 'test@example.com',
    password: 'hashed',
  } as unknown as UserDocument;

  const mockAuthService = {
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should call authService.login and send user in response', async () => {
      const mockRes = {
        send: jest.fn(),
      } as unknown as Response;

      await controller.login(mockUser, mockRes);

      expect(mockAuthService.login).toHaveBeenCalledWith(mockUser, mockRes);
      expect(mockRes.send).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('authenticate', () => {
    it('should return user from payload', async () => {
      const payload = { user: mockUser };

      const result = await controller.authenticate(payload);

      expect(result).toBe(mockUser);
    });
  });
});
