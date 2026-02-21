import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { Repository } from 'typeorm';
import { AnalysisService } from '../analysis.service';
import { Analysis } from '../entities/analysis.entity';
import { UsersService } from '../users/users.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('AnalysisService', () => {
  let service: AnalysisService;
  let repository: jest.Mocked<Repository<Analysis>>;
  let usersService: jest.Mocked<UsersService>;

  const mockAnalysis: Partial<Analysis> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    userId: 'user-123',
    propertyId: 'property-123',
    propertyAddress: '北京市朝阳区Test Address',
    summary: 'Test summary',
    fullReport: 'Full test report',
    status: 'completed',
    pointsCost: 0,
    isUnlocked: true,
    aiResults: {
      riskAssessment: { score: 80 },
      valuation: { price: 5000000 },
    } as any,
    errorMessage: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUser = {
    id: 'user-123',
    username: 'testuser',
    email: 'test@example.com',
    points: 100,
    memberLevel: 'free',
    freeReportCount: 1,
  };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const mockUsersService = {
      findById: jest.fn(),
      useFreeReport: jest.fn(),
      deductPoints: jest.fn(),
    };

    const mockConfigService = {
      get: jest.fn().mockReturnValue('http://ai-service:8000'),
    };

    const mockHttpService = {
      post: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalysisService,
        {
          provide: getRepositoryToken(Analysis),
          useValue: mockRepository,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
      ],
    }).compile();

    service = module.get<AnalysisService>(AnalysisService);
    repository = module.get(getRepositoryToken(Analysis));
    usersService = module.get(UsersService);
  });

  describe('create', () => {
    const createDto = {
      propertyId: 'property-123',
      propertyAddress: '北京市朝阳区Test Address',
      sourceUrl: 'http://example.com',
      sourceType: 'court',
    };

    it('should create analysis with free report', async () => {
      usersService.findById.mockResolvedValue(mockUser as any);
      usersService.useFreeReport = jest.fn().mockResolvedValue(true);
      usersService.deductPoints = jest.fn().mockResolvedValue(true);

      repository.create.mockReturnValue(mockAnalysis as Analysis);
      repository.save.mockResolvedValue(mockAnalysis as Analysis);

      // Mock the AI analysis to not run
      jest.spyOn(service as any, 'runAiAnalysis').mockResolvedValue();

      const result = await service.create('user-123', createDto);

      expect(usersService.useFreeReport).toHaveBeenCalledWith('user-123');
      expect(repository.create).toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalled();
    });

    it('should deduct points if no free report available', async () => {
      usersService.findById.mockResolvedValue({ ...mockUser, points: 100, freeReportCount: 0 } as any);
      usersService.useFreeReport = jest.fn().mockResolvedValue(false);
      usersService.deductPoints = jest.fn().mockResolvedValue(true);

      repository.create.mockReturnValue({ ...mockAnalysis, pointsCost: 50 } as Analysis);
      repository.save.mockResolvedValue({ ...mockAnalysis, pointsCost: 50 } as Analysis);

      jest.spyOn(service as any, 'runAiAnalysis').mockResolvedValue();

      const result = await service.create('user-123', createDto);

      expect(usersService.deductPoints).toHaveBeenCalledWith('user-123', 50);
    });

    it('should throw BadRequestException if insufficient points', async () => {
      usersService.findById.mockResolvedValue({ ...mockUser, points: 0, freeReportCount: 0 } as any);
      usersService.useFreeReport = jest.fn().mockResolvedValue(false);

      await expect(service.create('user-123', createDto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return paginated analyses', async () => {
      repository.findAndCount.mockResolvedValue([[mockAnalysis as Analysis], 1]);

      const result = await service.findAll('user-123', 1, 10);

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should mask full report for locked analyses', async () => {
      const lockedAnalysis = { ...mockAnalysis, isUnlocked: false, fullReport: 'Secret fullReport' };
      repository.findAndCount.mockResolvedValue([[lockedAnalysis as Analysis], 1]);

      const result = await service.findAll('user-123', 1, 10);

      expect(result.data[0].fullReport).toBeNull();
    });
  });

  describe('findOne', () => {
    it('should return an analysis by id', async () => {
      repository.findOne.mockResolvedValue(mockAnalysis as Analysis);

      const result = await service.findOne(mockAnalysis.id, 'user-123');

      expect(result).toEqual(mockAnalysis);
    });

    it('should throw NotFoundException if analysis not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent-id', 'user-123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('unlock', () => {
    it('should not deduct points if already unlocked', async () => {
      repository.findOne.mockResolvedValue({ ...mockAnalysis, isUnlocked: true } as Analysis);

      const result = await service.unlock(mockAnalysis.id, 'user-123');

      expect(usersService.deductPoints).not.toHaveBeenCalled();
      expect(result.isUnlocked).toBe(true);
    });

    it('should deduct points to unlock analysis', async () => {
      repository.findOne.mockResolvedValue({ ...mockAnalysis, isUnlocked: false, pointsCost: 0 } as Analysis);
      usersService.findById.mockResolvedValue({ ...mockUser, points: 100 } as any);
      usersService.deductPoints = jest.fn().mockResolvedValue(true);
      repository.save.mockResolvedValue({ ...mockAnalysis, isUnlocked: true, pointsCost: 50 } as Analysis);

      const result = await service.unlock(mockAnalysis.id, 'user-123');

      expect(usersService.deductPoints).toHaveBeenCalledWith('user-123', 50);
      expect(result.isUnlocked).toBe(true);
    });

    it('should throw BadRequestException if insufficient points', async () => {
      repository.findOne.mockResolvedValue({ ...mockAnalysis, isUnlocked: false } as Analysis);
      usersService.findById.mockResolvedValue({ ...mockUser, points: 0 } as any);

      await expect(service.unlock(mockAnalysis.id, 'user-123')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getAiResult', () => {
    it('should return AI results for unlocked analysis', async () => {
      repository.findOne.mockResolvedValue(mockAnalysis as Analysis);

      const result = await service.getAiResult(mockAnalysis.id, 'user-123');

      expect(result).toEqual(mockAnalysis.aiResults);
    });

    it('should throw BadRequestException if analysis is locked', async () => {
      repository.findOne.mockResolvedValue({ ...mockAnalysis, isUnlocked: false } as Analysis);

      await expect(service.getAiResult(mockAnalysis.id, 'user-123')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('retry', () => {
    it('should retry failed analysis', async () => {
      repository.findOne.mockResolvedValue({ ...mockAnalysis, status: 'failed', errorMessage: 'Error' } as Analysis);
      repository.save.mockResolvedValue({ ...mockAnalysis, status: 'pending', errorMessage: null } as Analysis);

      jest.spyOn(service as any, 'runAiAnalysis').mockResolvedValue();

      const result = await service.retry(mockAnalysis.id, 'user-123');

      expect(result.status).toBe('pending');
    });

    it('should throw BadRequestException if analysis is not failed', async () => {
      repository.findOne.mockResolvedValue({ ...mockAnalysis, status: 'completed' } as Analysis);

      await expect(service.retry(mockAnalysis.id, 'user-123')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('delete', () => {
    it('should delete an analysis', async () => {
      repository.findOne.mockResolvedValue(mockAnalysis as Analysis);
      repository.remove.mockResolvedValue(mockAnalysis as Analysis);

      await service.delete(mockAnalysis.id, 'user-123');

      expect(repository.remove).toHaveBeenCalledWith(mockAnalysis);
    });
  });
});
