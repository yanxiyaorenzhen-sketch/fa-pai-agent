import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentsService } from '../payments.service';
import { Order, Package } from '../entities/order.entity';
import { UsersService } from '../users/users.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let ordersRepository: jest.Mocked<Repository<Order>>;
  let packagesRepository: jest.Mocked<Repository<Package>>;
  let usersService: jest.Mocked<UsersService>;

  const mockPackage: Partial<Package> = {
    id: 'package-123',
    name: '单次尝鲜包',
    description: '适合首次体验的用户',
    price: 19,
    points: 200,
    freeReports: 3,
    isVip: false,
    vipDays: 0,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockOrder: Partial<Order> = {
    id: 'order-123',
    userId: 'user-123',
    orderNo: 'FA1234567890ABC',
    type: 'package',
    packageName: '单次尝鲜包',
    amount: 19,
    points: 200,
    freeReports: 3,
    status: 'pending',
    paymentMethod: null,
    transactionId: null,
    paidAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUser = {
    id: 'user-123',
    username: 'testuser',
    email: 'test@example.com',
    points: 100,
    memberLevel: 'free',
    memberExpireAt: null,
    freeReportCount: 1,
  };

  beforeEach(async () => {
    const mockOrdersRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      count: jest.fn(),
    };

    const mockPackagesRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      count: jest.fn(),
    };

    const mockUsersService = {
      findById: jest.fn(),
      updatePoints: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        {
          provide: getRepositoryToken(Order),
          useValue: mockOrdersRepository,
        },
        {
          provide: getRepositoryToken(Package),
          useValue: mockPackagesRepository,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
    ordersRepository = module.get(getRepositoryToken(Order));
    packagesRepository = module.get(getRepositoryToken(Package));
    usersService = module.get(UsersService);
  });

  describe('createOrder', () => {
    const createOrderDto = {
      packageId: 'package-123',
    };

    it('should create order from package', async () => {
      packagesRepository.findOne.mockResolvedValue(mockPackage as Package);
      ordersRepository.create.mockReturnValue(mockOrder as Order);
      ordersRepository.save.mockResolvedValue(mockOrder as Order);

      const result = await service.createOrder('user-123', createOrderDto);

      expect(packagesRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'package-123', isActive: true },
      });
      expect(ordersRepository.create).toHaveBeenCalled();
      expect(ordersRepository.save).toHaveBeenCalled();
      expect(result.packageName).toBe(mockPackage.name);
    });

    it('should create custom recharge order', async () => {
      const customDto = {
        amount: 100,
        points: 1000,
      };

      ordersRepository.create.mockReturnValue({
        ...mockOrder,
        type: 'recharge',
        packageName: '积分充值',
        ...customDto,
      } as Order);
      ordersRepository.save.mockResolvedValue({
        ...mockOrder,
        type: 'recharge',
        ...customDto,
      } as Order);

      const result = await service.createOrder('user-123', customDto);

      expect(result.type).toBe('recharge');
      expect(result.points).toBe(1000);
    });

    it('should throw NotFoundException if package not found', async () => {
      packagesRepository.findOne.mockResolvedValue(null);

      await expect(service.createOrder('user-123', createOrderDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException for custom recharge without amount/points', async () => {
      const invalidDto = {} as any;

      await expect(service.createOrder('user-123', invalidDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findAllOrders', () => {
    it('should return paginated orders', async () => {
      ordersRepository.findAndCount.mockResolvedValue([[mockOrder as Order], 1]);

      const result = await service.findAllOrders('user-123', 1, 10);

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('findOrder', () => {
    it('should return an order by id', async () => {
      ordersRepository.findOne.mockResolvedValue(mockOrder as Order);

      const result = await service.findOrder('order-123', 'user-123');

      expect(result).toEqual(mockOrder);
    });

    it('should throw NotFoundException if order not found', async () => {
      ordersRepository.findOne.mockResolvedValue(null);

      await expect(service.findOrder('nonexistent-id', 'user-123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('paymentCallback', () => {
    const callbackDto = {
      orderNo: 'FA1234567890ABC',
      transactionId: 'TXN123456',
      paymentMethod: 'alipay',
      status: 'paid',
    };

    it('should process successful payment', async () => {
      ordersRepository.findOne.mockResolvedValue(mockOrder as Order);
      usersService.updatePoints.mockResolvedValue();
      usersService.findById.mockResolvedValue(mockUser as any);
      usersService.update.mockResolvedValue();
      ordersRepository.save.mockResolvedValue({
        ...mockOrder,
        status: 'paid',
        transactionId: 'TXN123456',
        paidAt: expect.any(Date),
      } as any);

      const result = await service.paymentCallback(callbackDto);

      expect(usersService.updatePoints).toHaveBeenCalledWith('user-123', mockOrder.points);
      expect(result.status).toBe('paid');
    });

    it('should process cancelled payment', async () => {
      ordersRepository.findOne.mockResolvedValue(mockOrder as Order);
      ordersRepository.save.mockResolvedValue({
        ...mockOrder,
        status: 'cancelled',
      } as Order);

      const result = await service.paymentCallback({
        ...callbackDto,
        status: 'cancelled',
      });

      expect(result.status).toBe('cancelled');
    });

    it('should handle VIP package purchase', async () => {
      const vipOrder = { ...mockOrder, type: 'vip', packageName: '月度VIP' };
      const vipPackage = { ...mockPackage, name: '月度VIP', isVip: true, vipDays: 30 };

      ordersRepository.findOne.mockResolvedValue(vipOrder as Order);
      packagesRepository.findOne.mockResolvedValue(vipPackage as Package);
      usersService.updatePoints.mockResolvedValue();
      usersService.findById.mockResolvedValue(mockUser as any);
      usersService.update.mockResolvedValue();
      ordersRepository.save.mockResolvedValue({ ...vipOrder, status: 'paid' } as Order);

      const result = await service.paymentCallback(callbackDto);

      expect(usersService.update).toHaveBeenCalled();
    });

    it('should add free reports to user', async () => {
      const orderWithFreeReports = { ...mockOrder, freeReports: 5 };

      ordersRepository.findOne.mockResolvedValue(orderWithFreeReports as Order);
      usersService.updatePoints.mockResolvedValue();
      usersService.findById.mockResolvedValue({ ...mockUser, freeReportCount: 1 } as any);
      usersService.update.mockResolvedValue();
      ordersRepository.save.mockResolvedValue({ ...orderWithFreeReports, status: 'paid' } as Order);

      await service.paymentCallback(callbackDto);

      expect(usersService.update).toHaveBeenCalledWith('user-123', {
        freeReportCount: 6,
      });
    });
  });

  describe('getAllPackages', () => {
    it('should return all active packages', async () => {
      packagesRepository.find.mockResolvedValue([mockPackage as Package]);

      const result = await service.getAllPackages();

      expect(packagesRepository.find).toHaveBeenCalledWith({
        where: { isActive: true },
        order: { price: 'ASC' },
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('createPackage', () => {
    const createPackageDto = {
      name: '新套餐',
      description: '新套餐描述',
      price: 99,
      points: 1000,
      freeReports: 10,
      isVip: false,
      vipDays: 0,
    };

    it('should create a new package', async () => {
      packagesRepository.create.mockReturnValue(mockPackage as Package);
      packagesRepository.save.mockResolvedValue(mockPackage as Package);

      const result = await service.createPackage(createPackageDto);

      expect(packagesRepository.create).toHaveBeenCalledWith(createPackageDto);
      expect(packagesRepository.save).toHaveBeenCalled();
    });
  });

  describe('initDefaultPackages', () => {
    it('should not create packages if they already exist', async () => {
      packagesRepository.count.mockResolvedValue(5);

      await service.initDefaultPackages();

      expect(packagesRepository.save).not.toHaveBeenCalled();
    });

    it('should create default packages if none exist', async () => {
      packagesRepository.count.mockResolvedValue(0);
      packagesRepository.save.mockResolvedValue({} as Package);

      await service.initDefaultPackages();

      expect(packagesRepository.save).toHaveBeenCalledTimes(5);
    });
  });

  describe('generateOrderNo', () => {
    it('should generate order number with correct prefix', () => {
      const orderNo = (service as any).generateOrderNo();

      expect(orderNo).toMatch(/^FA\d+/);
      expect(orderNo.length).toBeGreaterThan(10);
    });
  });
});
