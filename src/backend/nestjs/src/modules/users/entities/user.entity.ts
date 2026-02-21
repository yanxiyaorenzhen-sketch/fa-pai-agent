import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Property } from '../properties/entities/property.entity';
import { Analysis } from '../analysis/entities/analysis.entity';
import { Order } from '../payments/entities/order.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  username: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ length: 255, select: false })
  password: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ type: 'int', default: 0 })
  points: number;

  @Column({ type: 'enum', enum: ['free', 'bronze', 'silver', 'gold', 'platinum'], default: 'free' })
  memberLevel: 'free' | 'bronze' | 'silver' | 'gold' | 'platinum';

  @Column({ default: false })
  isAdmin: boolean;

  @Column({ nullable: true })
  inviteCode: string;

  @Column({ nullable: true })
  invitedBy: string;

  @Column({ type: 'int', default: 0 })
  totalInvites: number;

  @Column({ type: 'datetime', nullable: true })
  memberExpireAt: Date;

  @Column({ type: 'int', default: 0 })
  freeReportCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Property, property => property.user)
  properties: Property[];

  @OneToMany(() => Analysis, analysis => analysis.user)
  analyses: Analysis[];

  @OneToMany(() => Order, order => order.user)
  orders: Order[];
}
