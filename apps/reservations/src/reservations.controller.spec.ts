import { Test, TestingModule } from '@nestjs/testing';
import { ReservationsController } from './reservations.controller';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { JwtAuthGuard } from '@app/common';
import type { UserDto } from '@app/common';
import { of, firstValueFrom } from 'rxjs';

describe('ReservationsController', () => {
  let controller: ReservationsController;
  let reservationsService: ReservationsService;

  const mockUser = {
    _id: 'user-123',
    email: 'test@example.com',
  } as UserDto;

  const mockReservation = {
    _id: 'res-123',
    startDate: new Date(),
    endDate: new Date(),
    userId: 'user-123',
    invoiceId: 'inv_123',
  };

  const mockCreateReservationDto: CreateReservationDto = {
    startDate: new Date('2025-01-01'),
    endDate: new Date('2025-01-05'),
    charge: { card: { token: 'tok_visa' }, amount: 100 },
  };

  const mockUpdateReservationDto: UpdateReservationDto = {
    startDate: new Date('2025-01-02'),
  };

  const mockReservationsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReservationsController],
      providers: [
        {
          provide: ReservationsService,
          useValue: mockReservationsService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ReservationsController>(ReservationsController);
    reservationsService = module.get<ReservationsService>(ReservationsService);
    jest.clearAllMocks();
    mockReservationsService.create.mockReturnValue(of(mockReservation));
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a reservation', async () => {
      const observable = await controller.create(
        mockCreateReservationDto,
        mockUser,
      );

      expect(mockReservationsService.create).toHaveBeenCalledWith(
        mockCreateReservationDto,
        mockUser._id,
      );
      const firstValue = await firstValueFrom(observable);
      expect(firstValue).toEqual(mockReservation);
    });
  });

  describe('findAll', () => {
    it('should return all reservations', async () => {
      const reservations = [mockReservation];
      mockReservationsService.findAll.mockResolvedValue(reservations);

      const result = await controller.findAll();

      expect(mockReservationsService.findAll).toHaveBeenCalled();
      expect(result).toEqual(reservations);
    });
  });

  describe('findOne', () => {
    it('should return a reservation by id', async () => {
      mockReservationsService.findOne.mockResolvedValue(mockReservation);

      const result = await controller.findOne('res-123');

      expect(mockReservationsService.findOne).toHaveBeenCalledWith('res-123');
      expect(result).toEqual(mockReservation);
    });
  });

  describe('update', () => {
    it('should update a reservation', async () => {
      mockReservationsService.update.mockResolvedValue(mockReservation);

      const result = await controller.update('res-123', mockUpdateReservationDto);

      expect(mockReservationsService.update).toHaveBeenCalledWith(
        'res-123',
        mockUpdateReservationDto,
      );
      expect(result).toEqual(mockReservation);
    });
  });

  describe('remove', () => {
    it('should remove a reservation', async () => {
      mockReservationsService.remove.mockResolvedValue(mockReservation);

      const result = await controller.remove('res-123');

      expect(mockReservationsService.remove).toHaveBeenCalledWith('res-123');
      expect(result).toEqual(mockReservation);
    });
  });
});
