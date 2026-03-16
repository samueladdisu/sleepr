import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { CreateChargeDto } from '@app/common';

describe('PaymentsController', () => {
  let controller: PaymentsController;
  let paymentsService: PaymentsService;

  const mockPaymentIntent = {
    id: 'pi_123',
    amount: 10000,
    status: 'succeeded',
  };

  const mockCreateChargeDto: CreateChargeDto = {
    card: { token: 'tok_visa' },
    amount: 100,
  };

  const mockPaymentsService = {
    createCharge: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentsController],
      providers: [
        {
          provide: PaymentsService,
          useValue: mockPaymentsService,
        },
      ],
    }).compile();

    controller = module.get<PaymentsController>(PaymentsController);
    paymentsService = module.get<PaymentsService>(PaymentsService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createCharge', () => {
    it('should create a charge and return payment intent', async () => {
      mockPaymentsService.createCharge.mockResolvedValue(mockPaymentIntent);

      const result = await controller.createCharge(mockCreateChargeDto);

      expect(mockPaymentsService.createCharge).toHaveBeenCalledWith(
        mockCreateChargeDto,
      );
      expect(result).toEqual(mockPaymentIntent);
    });
  });
});
