import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('analyses')
export class Analysis {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  propertyId: string;

  @Column({ length: 255 })
  propertyAddress: string;

  @Column({ type: 'text', nullable: true })
  summary: string;

  @Column({ type: 'text', nullable: true })
  fullReport: string;

  @Column({ type: 'enum', enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' })
  status: 'pending' | 'processing' | 'completed' | 'failed';

  @Column({ type: 'int', default: 0 })
  pointsCost: number;

  @Column({ default: false })
  isUnlocked: boolean;

  @Column({ type: 'json', nullable: true })
  aiResults: {
    pdfParser?: any;
    linkParser?: any;
    riskAssessment?: any;
    valuation?: any;
    biddingStrategy?: any;
    taxCalculation?: any;
  };

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, user => user.analyses)
  @JoinColumn({ name: 'userId' })
  user: User;
}
