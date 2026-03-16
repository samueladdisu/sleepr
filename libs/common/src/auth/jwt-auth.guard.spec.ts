import { ExecutionContext } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, of, throwError } from 'rxjs';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AUTH_SERVICE } from '../constants/services';

type TestRequest = {
  cookies?: {
    Authentication?: string;
  };
  user?: {
    _id: string;
    email: string;
  };
};

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let authClient: ClientProxy;

  const mockAuthClient = {
    send: jest.fn(),
  };

  const createContext = (request: TestRequest) =>
    ({
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    }) as ExecutionContext;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: AUTH_SERVICE,
          useValue: mockAuthClient,
        },
      ],
    }).compile();

    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
    authClient = module.get<ClientProxy>(AUTH_SERVICE);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
    expect(authClient).toBeDefined();
  });

  it('should return false when the authentication cookie is missing', () => {
    const request: TestRequest = { cookies: {} };
    const context = createContext(request);

    const result = guard.canActivate(context);

    expect(result).toBe(false);
    expect(mockAuthClient.send).not.toHaveBeenCalled();
  });

  it('should authenticate the user and attach it to the request', async () => {
    const user = { _id: 'user-1', email: 'test@example.com' };
    const request: TestRequest = {
      cookies: { Authentication: 'jwt-token' },
    };
    const context = createContext(request);
    mockAuthClient.send.mockReturnValue(of(user));

    const result = await firstValueFrom(guard.canActivate(context) as ReturnType<typeof of>);

    expect(mockAuthClient.send).toHaveBeenCalledWith('authenticate', {
      Authentication: 'jwt-token',
    });
    expect(result).toBe(true);
    expect(request.user).toEqual(user);
  });

  it('should return false when the auth service errors', async () => {
    const request: TestRequest = {
      cookies: { Authentication: 'jwt-token' },
    };
    const context = createContext(request);
    mockAuthClient.send.mockReturnValue(
      throwError(() => new Error('auth failed')),
    );

    const result = await firstValueFrom(guard.canActivate(context) as ReturnType<typeof of>);

    expect(result).toBe(false);
    expect(request.user).toBeUndefined();
  });
});
