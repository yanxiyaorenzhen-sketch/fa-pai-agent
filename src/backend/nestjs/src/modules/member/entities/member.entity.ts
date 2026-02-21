import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('point_records')
export class PointRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ type: 'enum', enum: ['recharge', 'analysis', 'invite', 'vip', 'reward', 'deduct'], default: 'deduct' })
  type: 'recharge' | 'analysis' | 'invite' | 'vip' | 'reward' | 'deduct';

  @Column({ type: 'int' })
  points: number;

  @Column({ type: 'int', default: 0 })
  balanceAfter: number;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ nullable: true })
  relatedId: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;
}

@Entity('invite_records')
export class InviteRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  inviterId: string;

  @Column()
  invitedId: string;

  @Column({ type: 'int', default: 30 })
  rewardPoints: number;

  @Column({ default: false })
  isFirstPurchase: boolean;

  @Column({ type: 'datetime', nullable: true })
  firstPurchaseAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'inviterId' })
  inviter: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'invitedId' })
  invited: User;
}
