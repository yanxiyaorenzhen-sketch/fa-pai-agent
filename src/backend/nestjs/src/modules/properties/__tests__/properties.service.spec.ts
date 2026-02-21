import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PropertiesService } from '../properties.service';
import { Property } from '../entities/property.entity';
import { NotFoundException } from '@nestjs/common';

describe('PropertiesService', () => {
  let service: PropertiesService;
  let repository: jest.Mocked<Repository<Property>>;

  const mockProperty: Partial<Property> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    userId: 'user-123',
    title: 'Test Property',
    province: '北京市',
    city: '北京市',
    district: '朝阳区',
    address: 'Test Address 123',
    area: 100,
    buildingType: '住宅',
    floor: '10/30',
    totalPrice: 5000000,
    unitPrice: 50000,
    courtName: '朝阳区人民法院',
    auctionStartTime: new Date('2024-01-01'),
    auctionEndTime: new Date('2024-02-01'),
    status: 'pending',
    sourceUrl: 'http://example.com/property',
    sourceType: 'court',
    isFavorite: false,
    isArchived: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      remove: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PropertiesService,
        {
          provide: getRepositoryToken(Property),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<PropertiesService>(PropertiesService);
    repository = module.get(getRepositoryToken(Property));
  });

  describe('create', () => {
    const createDto = {
      title: 'New Property',
      province: '上海市',
      city: '上海市',
      district: '浦东新区',
    };

    it('should create a new property', async () => {
      repository.create.mockReturnValue(mockProperty as Property);
      repository.save.mockResolvedValue(mockProperty as Property);

      const result = await service.create('user-123', createDto);

      expect(repository.create).toHaveBeenCalledWith({
        ...createDto,
        userId: 'user-123',
      });
      expect(repository.save).toHaveBeenCalled();
      expect(result).toEqual(mockProperty);
    });
  });

  describe('findAll', () => {
    it('should return paginated properties', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[mockProperty], 1]),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder as any);

      const result = await service.findAll('user-123', { page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter by province', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[mockProperty], 1]),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder as any);

      await service.findAll('user-123', { page: 1, limit: 10, province: '北京市' });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'property.province = :province',
        { province: '北京市' },
      );
    });

    it('should filter by status', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[mockProperty], 1]),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder as any);

      await service.findAll('user-123', { page: 1, limit: 10, status: 'pending' });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'property.status = :status',
        { status: 'pending' },
      );
    });

    it('should filter by keyword', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[mockProperty], 1]),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder as any);

      await service.findAll('user-123', { page: 1, limit: 10, keyword: '朝阳' });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        '(property.title LIKE :keyword OR property.address LIKE :keyword)',
        { keyword: '%朝阳%' },
      );
    });
  });

  describe('findOne', () => {
    it('should return a property by id', async () => {
      repository.findOne.mockResolvedValue(mockProperty as Property);

      const result = await service.findOne(mockProperty.id, 'user-123');

      expect(result).toEqual(mockProperty);
    });

    it('should throw NotFoundException if property not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent-id', 'user-123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const updateDto = { title: 'Updated Title' };

    it('should update a property', async () => {
      repository.findOne.mockResolvedValue(mockProperty as Property);
      repository.save.mockResolvedValue({ ...mockProperty, ...updateDto } as Property);

      const result = await service.update(mockProperty.id, 'user-123', updateDto);

      expect(repository.save).toHaveBeenCalled();
      expect(result.title).toBe(updateDto.title);
    });
  });

  describe('remove', () => {
    it('should remove a property', async () => {
      repository.findOne.mockResolvedValue(mockProperty as Property);
      repository.remove.mockResolvedValue(mockProperty as Property);

      await service.remove(mockProperty.id, 'user-123');

      expect(repository.remove).toHaveBeenCalledWith(mockProperty);
    });
  });

  describe('archive', () => {
    it('should archive a property', async () => {
      repository.findOne.mockResolvedValue(mockProperty as Property);
      repository.save.mockResolvedValue({ ...mockProperty, isArchived: true } as Property);

      const result = await service.archive(mockProperty.id, 'user-123');

      expect(result.isArchived).toBe(true);
    });
  });

  describe('toggleFavorite', () => {
    it('should toggle favorite status', async () => {
      repository.findOne.mockResolvedValue(mockProperty as Property);
      repository.save.mockResolvedValue({ ...mockProperty, isFavorite: true } as Property);

      const result = await service.toggleFavorite(mockProperty.id, 'user-123');

      expect(result.isFavorite).toBe(true);
    });
  });

  describe('getFavoriteProperties', () => {
    it('should return favorite properties', async () => {
      repository.find.mockResolvedValue([mockProperty as Property]);

      const result = await service.getFavoriteProperties('user-123');

      expect(repository.find).toHaveBeenCalledWith({
        where: { userId: 'user-123', isFavorite: true, isArchived: false },
        order: { createdAt: 'DESC' },
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('getArchivedProperties', () => {
    it('should return archived properties', async () => {
      repository.find.mockResolvedValue([mockProperty as Property]);

      const result = await service.getArchivedProperties('user-123');

      expect(repository.find).toHaveBeenCalledWith({
        where: { userId: 'user-123', isArchived: true },
        order: { updatedAt: 'DESC' },
      });
      expect(result).toHaveLength(1);
    });
  });
});
