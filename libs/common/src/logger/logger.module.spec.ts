import 'reflect-metadata';
import { MODULE_METADATA } from '@nestjs/common/constants';
import { LoggerModule } from './logger.module';

describe('LoggerModule', () => {
  it('should be defined', () => {
    expect(LoggerModule).toBeDefined();
  });

  it('should configure logger imports', () => {
    const imports = Reflect.getMetadata(MODULE_METADATA.IMPORTS, LoggerModule);

    expect(imports).toBeDefined();
    expect(imports).toHaveLength(1);
  });
});
