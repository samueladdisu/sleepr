import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateChargeDto } from './create-charge.dto';

describe('CreateChargeDto', () => {
  it('should validate a valid charge payload', async () => {
    const dto = plainToInstance(CreateChargeDto, {
      card: {
        token: 'tok_visa',
      },
      amount: 42,
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('should fail when card data is missing', async () => {
    const dto = plainToInstance(CreateChargeDto, {
      amount: 42,
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'card')).toBe(true);
  });

  it('should fail when amount is not a number', async () => {
    const dto = plainToInstance(CreateChargeDto, {
      card: {
        token: 'tok_visa',
      },
      amount: '42',
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'amount')).toBe(true);
  });
});
