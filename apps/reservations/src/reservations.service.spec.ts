import { Test, TestingModule } from '@nestjs/testing';
import { ReservationsService } from './reservations.service';
import { ReservationsRepository } from './reservations.repository';
import { PAYMENTS_SERVICE } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { of, firstValueFrom } from 'rxjs';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';

describe('ReservationsService', () => {
  let service: ReservationsService;
  let reservationsRepository: ReservationsRepository;
  let paymentsService: ClientProxy;

  const mockReservation = {
    _id: 'res-123',
    startDate: new Date(),
    endDate: new Date(),
    userId: 'user-123',
    invoiceId: 'inv_123',
  };

  const mockPaymentResponse = { id: 'inv_123' };

  const mockReservationsRepository = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    findOneAndDelete: jest.fn(),
  };

  const mockPaymentsService = {
    send: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationsService,
        {
          provide: ReservationsRepository,
          useValue: mockReservationsRepository,
        },
        {
          provide: PAYMENTS_SERVICE,
          useValue: mockPaymentsService,
        },
      ],
    }).compile();

    service = module.get<ReservationsService>(ReservationsService);
    reservationsRepository =
      module.get<ReservationsRepository>(ReservationsRepository);
    paymentsService = module.get<ClientProxy>(PAYMENTS_SERVICE);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should send charge to payments service and create reservation', async () => {
      const createReservationDto: CreateReservationDto = {
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-01-05'),
        charge: { card: { token: 'tok_visa' }, amount: 100 },
      };
      const userId = 'user-123';

      mockPaymentsService.send.mockReturnValue(of(mockPaymentResponse));
      mockReservationsRepository.create.mockResolvedValue(mockReservation);

      const resultObservable = await service.create(createReservationDto, userId);
      const resultPromise = await firstValueFrom(resultObservable);
      const result = await resultPromise;

      expect(mockPaymentsService.send).toHaveBeenCalledWith(
        'create-charge',
        createReservationDto.charge,
      );
      expect(mockReservationsRepository.create).toHaveBeenCalledWith({
        ...createReservationDto,
        timestamp: expect.any(Date),
        userId,
        invoiceId: mockPaymentResponse.id,
      });
      expect(result).toEqual(mockReservation);
    });
  });

  describe('findAll', () => {
    it('should return all reservations', async () => {
      const reservations = [mockReservation];
      mockReservationsRepository.find.mockResolvedValue(reservations);

      const result = await service.findAll();

      expect(mockReservationsRepository.find).toHaveBeenCalledWith({});
      expect(result).toEqual(reservations);
    });
  });

  describe('findOne', () => {
    it('should return a reservation by id', async () => {
      mockReservationsRepository.findOne.mockResolvedValue(mockReservation);

      const result = await service.findOne('res-123');

      expect(mockReservationsRepository.findOne).toHaveBeenCalledWith({
        _id: 'res-123',
      });
      expect(result).toEqual(mockReservation);
    });
  });

  describe('update', () => {
    it('should update a reservation', async () => {
      const updateReservationDto: UpdateReservationDto = {
        startDate: new Date('2025-01-02'),
      };
      mockReservationsRepository.findOneAndUpdate.mockResolvedValue(
        mockReservation,
      );

      const result = await service.update('res-123', updateReservationDto);

      expect(mockReservationsRepository.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: 'res-123' },
        { $set: updateReservationDto },
      );
      expect(result).toEqual(mockReservation);
    });
  });

  describe('remove', () => {
    it('should remove a reservation', async () => {
      mockReservationsRepository.findOneAndDelete.mockResolvedValue(
        mockReservation,
      );

      const result = await service.remove('res-123');

      expect(mockReservationsRepository.findOneAndDelete).toHaveBeenCalledWith({
        _id: 'res-123',
      });
      expect(result).toEqual(mockReservation);
    });
  });
});
