import 'reflect-metadata';
import { ExecutionContext } from '@nestjs/common';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';
import { CurrentUser } from './current-user.decorator';

describe('CurrentUser', () => {
  it('should extract the current user from the request', () => {
    class TestController {
      test(@CurrentUser() _user: unknown) {}
    }

    const metadata = Reflect.getMetadata(
      ROUTE_ARGS_METADATA,
      TestController,
      'test',
    );
    const customParam = Object.values(metadata)[0] as {
      factory: (_data: unknown, context: ExecutionContext) => unknown;
    };
    const user = { _id: 'user-1', email: 'test@example.com' };
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    } as ExecutionContext;

    const result = customParam.factory(undefined, context);

    expect(result).toEqual(user);
  });
});
