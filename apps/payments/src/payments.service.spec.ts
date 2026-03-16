import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsService } from './payments.service';
import { ConfigService } from '@nestjs/config';
import { CreateChargeDto } from '@app/common';

const mockStripe = {
  paymentMethods: {
    create: jest.fn(),
  },
  paymentIntents: {
    create: jest.fn(),
  },
};

jest.mock('stripe', () => {
  return jest.fn().mockImplementation(() => mockStripe);
});

describe('PaymentsService', () => {
  let service: PaymentsService;

  const mockConfigService = {
    get: jest.fn().mockReturnValue('sk_test_123'),
  };

  const mockPaymentMethod = { id: 'pm_123' };
  const mockPaymentIntent = {
    id: 'pi_123',
    amount: 10000,
    status: 'succeeded',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockConfigService.get.mockReturnValue('sk_test_123');
    mockStripe.paymentMethods.create.mockResolvedValue(mockPaymentMethod);
    mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCharge', () => {
    it('should create payment method and payment intent', async () => {
      const createChargeDto: CreateChargeDto = {
        card: { token: 'tok_visa' },
        amount: 100,
      };

      const result = await service.createCharge(createChargeDto);

      expect(mockStripe.paymentMethods.create).toHaveBeenCalledWith({
        type: 'card',
        card: { token: createChargeDto.card.token },
      });
      expect(mockStripe.paymentIntents.create).toHaveBeenCalledWith({
        amount: 10000,
        currency: 'usd',
        payment_method: mockPaymentMethod.id,
        confirm: true,
        payment_method_types: ['card'],
      });
      expect(result).toEqual(mockPaymentIntent);
    });

    it('should convert amount to cents', async () => {
      const createChargeDto: CreateChargeDto = {
        card: { token: 'tok_visa' },
        amount: 50.5,
      };

      await service.createCharge(createChargeDto);

      expect(mockStripe.paymentIntents.create).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 5050,
        }),
      );
    });
  });
});
