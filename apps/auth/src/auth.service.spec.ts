import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserDocument } from './users/models/user.schema';
import type { Response } from 'express';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let configService: ConfigService;

  const mockUser = {
    _id: { toHexString: () => 'user-123' },
    email: 'test@example.com',
  } as unknown as UserDocument;

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('jwt-token'),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue(3600),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should set Authentication cookie with JWT token', async () => {
      const mockRes = {
        cookie: jest.fn(),
      } as unknown as Response;

      await service.login(mockUser, mockRes);

      expect(mockJwtService.sign).toHaveBeenCalledWith({
        userId: 'user-123',
      });
      expect(mockConfigService.get).toHaveBeenCalledWith('JWT_EXPIRATION');
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'Authentication',
        'jwt-token',
        expect.objectContaining({
          httpOnly: true,
          expires: expect.any(Date),
        }),
      );
    });
  });
});
