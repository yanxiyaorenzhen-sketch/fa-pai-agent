import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('properties')
export class Property {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ length: 255 })
  title: string;

  @Column({ length: 50 })
  province: string;

  @Column({ length: 50 })
  city: string;

  @Column({ length: 50, nullable: true })
  district: string;

  @Column({ length: 255, nullable: true })
  address: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  area: number;

  @Column({ length: 20, nullable: true })
  buildingType: string;

  @Column({ length: 20, nullable: true })
  floor: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  totalPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  unitPrice: number;

  @Column({ length: 255, nullable: true })
  courtName: string;

  @Column({ type: 'datetime', nullable: true })
  auctionStartTime: Date;

  @Column({ type: 'datetime', nullable: true })
  auctionEndTime: Date;

  @Column({ length: 50, nullable: true })
  status: string;

  @Column({ type: 'text', nullable: true })
  sourceUrl: string;

  @Column({ type: 'text', nullable: true })
  sourceType: string;

  @Column({ type: 'text', nullable: true })
  basicInfo: string;

  @Column({ type: 'text', nullable: true })
  houseInfo: string;

  @Column({ type: 'text', nullable: true })
  landInfo: string;

  @Column({ default: false })
  isFavorite: boolean;

  @Column({ default: false })
  isArchived: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, user => user.properties)
  @JoinColumn({ name: 'userId' })
  user: User;
}
