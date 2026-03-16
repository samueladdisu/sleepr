import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CardDto } from './card.dto';

describe('CardDto', () => {
  it('should validate a valid token', async () => {
    const dto = plainToInstance(CardDto, {
      token: 'tok_visa',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('should fail when token is empty', async () => {
    const dto = plainToInstance(CardDto, {
      token: '',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('token');
  });
});
