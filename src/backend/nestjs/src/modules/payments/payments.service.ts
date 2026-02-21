import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, Package } from './entities/order.entity';
import { CreateOrderDto, CreatePackageDto, PaymentCallbackDto } from './dto/payment.dto';
import { UsersService } from '../users/users.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(Package)
    private packagesRepository: Repository<Package>,
    private usersService: UsersService,
  ) {}

  async createOrder(userId: string, createOrderDto: CreateOrderDto): Promise<Order> {
    const { packageId } = createOrderDto;
    
    let packageInfo: Package;
    if (packageId) {
      packageInfo = await this.packagesRepository.findOne({ where: { id: packageId, isActive: true } });
      if (!packageInfo) {
        throw new NotFoundException('套餐不存在');
      }
    } else {
      // Custom recharge
      const { amount, points } = createOrderDto;
      if (!amount || !points) {
        throw new BadRequestException('请指定充值金额和积分');
      }
      
      const order = this.ordersRepository.create({
        userId,
        orderNo: this.generateOrderNo(),
        type: 'recharge',
        packageName: '积分充值',
        amount,
        points,
        freeReports: 0,
        status: 'pending',
      });
      
      return this.ordersRepository.save(order);
    }

    // Create order from package
    const order = this.ordersRepository.create({
      userId,
      orderNo: this.generateOrderNo(),
      type: packageInfo.isVip ? 'vip' : 'package',
      packageName: packageInfo.name,
      amount: packageInfo.price,
      points: packageInfo.points,
      freeReports: packageInfo.freeReports,
      status: 'pending',
    });

    return this.ordersRepository.save(order);
  }

  async findAllOrders(userId: string, page = 1, limit = 10): Promise<{ data: Order[]; total: number }> {
    const [data, total] = await this.ordersRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total };
  }

  async findOrder(id: string, userId: string): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id, userId },
      relations: ['user'],
    });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    return order;
  }

  async paymentCallback(callbackDto: PaymentCallbackDto): Promise<Order> {
    const { orderNo, transactionId, paymentMethod, status } = callbackDto;
    
    const order = await this.ordersRepository.findOne({ where: { orderNo } });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    if (status === 'paid') {
      order.status = 'paid';
      order.transactionId = transactionId;
      order.paymentMethod = paymentMethod;
      order.paidAt = new Date();

      // Add points and free reports to user
      await this.usersService.updatePoints(order.userId, order.points);

      // Handle VIP membership
      if (order.type === 'vip') {
        const packageInfo = await this.packagesRepository.findOne({ 
          where: { name: order.packageName, isVip: true } 
        });
        
        if (packageInfo) {
          const user = await this.usersService.findById(order.userId);
          const currentExpire = user.memberExpireAt ? new Date(user.memberExpireAt) : new Date();
          const newExpire = new Date(currentExpire);
          newExpire.setDate(newExpire.getDate() + packageInfo.vipDays);
          
          // Update user VIP status
          await this.usersService.update(order.userId, {
            memberLevel: 'gold',
            memberExpireAt: newExpire,
          });
        }
      }

      // Handle free reports
      if (order.freeReports > 0) {
        const user = await this.usersService.findById(order.userId);
        await this.usersService.update(order.userId, {
          freeReportCount: user.freeReportCount + order.freeReports,
        });
      }
    } else if (status === 'cancelled') {
      order.status = 'cancelled';
    }

    return this.ordersRepository.save(order);
  }

  async getAllPackages(): Promise<Package[]> {
    return this.packagesRepository.find({
      where: { isActive: true },
      order: { price: 'ASC' },
    });
  }

  async createPackage(createPackageDto: CreatePackageDto): Promise<Package> {
    const package_ = this.packagesRepository.create(createPackageDto);
    return this.packagesRepository.save(package_);
  }

  async initDefaultPackages(): Promise<void> {
    const existing = await this.packagesRepository.count();
    if (existing > 0) return;

    const defaultPackages: CreatePackageDto[] = [
      {
        name: '单次尝鲜包',
        description: '适合首次体验的用户',
        price: 19,
        points: 200,
        freeReports: 3,
        isVip: false,
        vipDays: 0,
      },
      {
        name: '投资进阶包',
        description: '适合认真投资的用户',
        price: 48,
        points: 500,
        freeReports: 8,
        isVip: false,
        vipDays: 0,
      },
      {
        name: '机构专业包',
        description: '适合专业投资机构',
        price: 96,
        points: 1200,
        freeReports: 20,
        isVip: false,
        vipDays: 0,
      },
      {
        name: '月度VIP',
        description: '30天VIP会员',
        price: 68,
        points: 0,
        freeReports: 10,
        isVip: true,
        vipDays: 30,
      },
      {
        name: '年度VIP',
        description: '365天VIP会员',
        price: 368,
        points: 0,
        freeReports: 50,
        isVip: true,
        vipDays: 365,
      },
    ];

    for (const pkg of defaultPackages) {
      await this.packagesRepository.save(this.packagesRepository.create(pkg));
    }
  }

  private generateOrderNo(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `FA${timestamp}${random}`;
  }
}
