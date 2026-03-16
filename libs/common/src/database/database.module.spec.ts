import 'reflect-metadata';
import { MODULE_METADATA } from '@nestjs/common/constants';
import { MongooseModule } from '@nestjs/mongoose';
import { DatabaseModule } from './database.module';

describe('DatabaseModule', () => {
  it('should register a mongoose feature module', () => {
    const featureModule = DatabaseModule.forFeature([
      {
        name: 'Reservation',
        schema: {} as never,
      },
    ]);

    expect(featureModule).toBeDefined();
    expect(featureModule.module).toBe(MongooseModule);
  });

  it('should declare imports metadata', () => {
    const imports = Reflect.getMetadata(MODULE_METADATA.IMPORTS, DatabaseModule);

    expect(imports).toBeDefined();
    expect(imports).toHaveLength(1);
  });
});
