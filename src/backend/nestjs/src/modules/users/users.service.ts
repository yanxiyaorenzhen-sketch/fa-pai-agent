import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { RegisterDto, LoginDto, UpdateUserDto, ChangePasswordDto } from './dto/user.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ user: Partial<User>; accessToken: string }> {
    const { username, email, password, phone, inviteCode } = registerDto;

    // Check if user exists
    const existingUser = await this.usersRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('用户已存在');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate invite code
    const userInviteCode = uuidv4().slice(0, 8).toUpperCase();

    // Check invite code
    let invitedBy = null;
    if (inviteCode) {
      const inviter = await this.usersRepository.findOne({ where: { inviteCode } });
      if (inviter) {
        invitedBy = inviter.id;
        // Award points to inviter
        inviter.points += 30;
        inviter.totalInvites += 1;
        await this.usersRepository.save(inviter);
      }
    }

    // Create user
    const user = this.usersRepository.create({
      username,
      email,
      password: hashedPassword,
      phone,
      inviteCode: userInviteCode,
      invitedBy,
      points: inviteCode ? 50 : 0, // New user reward
      freeReportCount: 1, // Free first report
    });

    await this.usersRepository.save(user);

    // Generate token
    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    const { password: _, ...result } = user;
    return { user: result, accessToken };
  }

  async login(loginDto: LoginDto): Promise<{ user: Partial<User>; accessToken: string }> {
    const { email, password } = loginDto;

    const user = await this.usersRepository.findOne({ 
      where: { email },
      select: ['id', 'username', 'email', 'password', 'points', 'memberLevel', 'isAdmin', 'freeReportCount'],
    });

    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    const { password: _, ...result } = user;
    return { user: result, accessToken };
  }

  async findById(id: string): Promise<Partial<User>> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }
    const { password: _, ...result } = user;
    return result;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<Partial<User>> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    Object.assign(user, updateUserDto);
    await this.usersRepository.save(user);

    const { password: _, ...result } = user;
    return result;
  }

  async changePassword(id: string, changePasswordDto: ChangePasswordDto): Promise<void> {
    const { oldPassword, newPassword } = changePasswordDto;
    
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('原密码错误');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await this.usersRepository.save(user);
  }

  async updatePoints(id: string, points: number): Promise<void> {
    await this.usersRepository.increment({ id }, 'points', points);
  }

  async deductPoints(id: string, points: number): Promise<boolean> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user || user.points < points) {
      return false;
    }
    await this.usersRepository.decrement({ id }, 'points', points);
    return true;
  }

  async useFreeReport(id: string): Promise<boolean> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user || user.freeReportCount <= 0) {
      return false;
    }
    await this.usersRepository.decrement({ id }, 'freeReportCount', 1);
    return true;
  }

  async getUserStats(id: string): Promise<any> {
    const user = await this.usersRepository.findOne({ 
      where: { id },
      relations: ['properties', 'analyses', 'orders'],
    });
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    return {
      totalProperties: user.properties?.length || 0,
      totalAnalyses: user.analyses?.length || 0,
      totalOrders: user.orders?.length || 0,
      points: user.points,
      memberLevel: user.memberLevel,
      freeReportCount: user.freeReportCount,
    };
  }
}
