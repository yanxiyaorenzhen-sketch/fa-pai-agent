import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { UsersService } from '../users.service';
import { User } from '../entities/user.entity';
import { UnauthorizedException, ConflictException } from '@nestjs/common';

describe('UsersService', () => {
  let service: UsersService;
  let repository: jest.Mocked<Repository<User>>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUser: Partial<User> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    username: 'testuser',
    email: 'test@example.com',
    password: 'hashedPassword',
    phone: '13800138000',
    points: 100,
    memberLevel: 'free',
    isAdmin: false,
    inviteCode: 'TEST1234',
    invitedBy: null,
    totalInvites: 0,
    memberExpireAt: null,
    freeReportCount: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      increment: jest.fn(),
      decrement: jest.fn(),
    };

    const mockJwtService = {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get(getRepositoryToken(User));
    jwtService = module.get<JwtService>(JwtService);
  });

  describe('register', () => {
    const registerDto = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      phone: '13800138000',
    };

    it('should successfully register a new user', async () => {
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(mockUser as User);
      repository.save.mockResolvedValue(mockUser as User);

      const result = await service.register(registerDto);

      expect(repository.findOne).toHaveBeenCalledWith({ where: { email: registerDto.email } });
      expect(repository.create).toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalled();
      expect(result.accessToken).toBe('mock-jwt-token');
      expect(result.user.email).toBe(registerDto.email);
    });

    it('should throw ConflictException if user already exists', async () => {
      repository.findOne.mockResolvedValue(mockUser as User);

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
    });

    it('should award points for valid invite code', async () => {
      const inviter = { ...mockUser, id: 'inviter-id', points: 50, totalInvites: 0 };
      repository.findOne
        .mockResolvedValueOnce(null) // Check if user exists
        .mockResolvedValueOnce(inviter as User); // Check invite code
      
      repository.create.mockReturnValue(mockUser as User);
      repository.save.mockResolvedValue(mockUser as User);

      await service.register({ ...registerDto, inviteCode: 'VALID123' });

      expect(repository.save).toHaveBeenCalledTimes(2);
    });
  });

  describe('login', () => {
    const loginDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should successfully login with correct credentials', async () => {
      repository.findOne.mockResolvedValue({
        ...mockUser,
        password: 'hashedPassword',
      } as User);

      const result = await service.login(loginDto);

      expect(result.accessToken).toBe('mock-jwt-token');
      expect(result.user.email).toBe(loginDto.email);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password is incorrect', async () => {
      repository.findOne.mockResolvedValue({
        ...mockUser,
        password: 'hashedPassword',
      } as User);

      // Mock bcrypt.compare to return false
      const bcrypt = require('bcrypt');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('findById', () => {
    it('should return user without password', async () => {
      repository.findOne.mockResolvedValue(mockUser as User);

      const result = await service.findById(mockUser.id);

      expect(result.password).toBeUndefined();
      expect(result.email).toBe(mockUser.email);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findById('nonexistent-id')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('update', () => {
    const updateDto = { username: 'newusername' };

    it('should successfully update user', async () => {
      repository.findOne.mockResolvedValue(mockUser as User);
      repository.save.mockResolvedValue({ ...mockUser, ...updateDto } as User);

      const result = await service.update(mockUser.id, updateDto);

      expect(repository.save).toHaveBeenCalled();
      expect(result.username).toBe(updateDto.username);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.update('nonexistent-id', updateDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('changePassword', () => {
    const changePasswordDto = {
      oldPassword: 'oldpassword',
      newPassword: 'newpassword',
    };

    it('should successfully change password', async () => {
      repository.findOne.mockResolvedValue(mockUser as User);
      
      const bcrypt = require('bcrypt');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('newhashedpassword');
      repository.save.mockResolvedValue({ ...mockUser, password: 'newhashedpassword' } as User);

      await expect(
        service.changePassword(mockUser.id, changePasswordDto),
      ).resolves.not.toThrow();
    });

    it('should throw UnauthorizedException if old password is incorrect', async () => {
      repository.findOne.mockResolvedValue(mockUser as User);
      
      const bcrypt = require('bcrypt');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);

      await expect(
        service.changePassword(mockUser.id, changePasswordDto),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('updatePoints', () => {
    it('should increment user points', async () => {
      repository.increment.mockResolvedValue({ affected: 1 } as any);

      await service.updatePoints(mockUser.id, 50);

      expect(repository.increment).toHaveBeenCalledWith(
        { id: mockUser.id },
        'points',
        50,
      );
    });
  });

  describe('deductPoints', () => {
    it('should deduct points if user has enough', async () => {
      repository.findOne.mockResolvedValue(mockUser as User);
      repository.decrement.mockResolvedValue({ affected: 1 } as any);

      const result = await service.deductPoints(mockUser.id, 50);

      expect(result).toBe(true);
      expect(repository.decrement).toHaveBeenCalled();
    });

    it('should return false if user has insufficient points', async () => {
      repository.findOne.mockResolvedValue({ ...mockUser, points: 10 } as User);

      const result = await service.deductPoints(mockUser.id, 50);

      expect(result).toBe(false);
      expect(repository.decrement).not.toHaveBeenCalled();
    });

    it('should return false if user not found', async () => {
      repository.findOne.mockResolvedValue(null);

      const result = await service.deductPoints('nonexistent-id', 50);

      expect(result).toBe(false);
    });
  });

  describe('useFreeReport', () => {
    it('should use free report if available', async () => {
      repository.findOne.mockResolvedValue(mockUser as User);
      repository.decrement.mockResolvedValue({ affected: 1 } as any);

      const result = await service.useFreeReport(mockUser.id);

      expect(result).toBe(true);
      expect(repository.decrement).toHaveBeenCalledWith(
        { id: mockUser.id },
        'freeReportCount',
        1,
      );
    });

    it('should return false if no free reports available', async () => {
      repository.findOne.mockResolvedValue({ ...mockUser, freeReportCount: 0 } as User);

      const result = await service.useFreeReport(mockUser.id);

      expect(result).toBe(false);
      expect(repository.decrement).not.toHaveBeenCalled();
    });
  });

  describe('getUserStats', () => {
    it('should return user statistics', async () => {
      repository.findOne.mockResolvedValue({
        ...mockUser,
        properties: [{ id: '1' }, { id: '2' }],
        analyses: [{ id: '1' }],
        orders: [{ id: '1' }, { id: '2' }, { id: '3' }],
      } as any);

      const result = await service.getUserStats(mockUser.id);

      expect(result.totalProperties).toBe(2);
      expect(result.totalAnalyses).toBe(1);
      expect(result.totalOrders).toBe(3);
      expect(result.points).toBe(mockUser.points);
    });
  });
});
