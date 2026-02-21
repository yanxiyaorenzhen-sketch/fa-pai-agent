import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ length: 100 })
  orderNo: string;

  @Column({ type: 'enum', enum: ['recharge', 'package', 'vip'], default: 'recharge' })
  type: 'recharge' | 'package' | 'vip';

  @Column({ length: 50 })
  packageName: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'int', default: 0 })
  points: number;

  @Column({ type: 'int', default: 0 })
  freeReports: number;

  @Column({ type: 'enum', enum: ['pending', 'paid', 'cancelled', 'refunded'], default: 'pending' })
  status: 'pending' | 'paid' | 'cancelled' | 'refunded';

  @Column({ length: 50, nullable: true })
  paymentMethod: string;

  @Column({ length: 100, nullable: true })
  transactionId: string;

  @Column({ type: 'datetime', nullable: true })
  paidAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, user => user.orders)
  @JoinColumn({ name: 'userId' })
  user: User;
}

@Entity('packages')
export class Package {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'int' })
  points: number;

  @Column({ type: 'int', default: 0 })
  freeReports: number;

  @Column({ default: false })
  isVip: boolean;

  @Column({ type: 'int', default: 0 })
  vipDays: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
