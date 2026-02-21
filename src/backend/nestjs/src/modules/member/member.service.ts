import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PointRecord, InviteRecord } from './entities/member.entity';

@Injectable()
export class MemberService {
  constructor(
    @InjectRepository(PointRecord)
    private pointRecordsRepository: Repository<PointRecord>,
    @InjectRepository(InviteRecord)
    private inviteRecordsRepository: Repository<InviteRecord>,
  ) {}

  async getPointRecords(userId: string, page = 1, limit = 20): Promise<{ data: PointRecord[]; total: number }> {
    const [data, total] = await this.pointRecordsRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total };
  }

  async addPointRecord(userId: string, type: string, points: number, balanceAfter: number, description: string, relatedId?: string): Promise<PointRecord> {
    const record = this.pointRecordsRepository.create({
      userId,
      type: type as any,
      points,
      balanceAfter,
      description,
      relatedId,
    });

    return this.pointRecordsRepository.save(record);
  }

  async getInviteRecords(userId: string): Promise<InviteRecord[]> {
    return this.inviteRecordsRepository.find({
      where: { inviterId: userId },
      order: { createdAt: 'DESC' },
      relations: ['invited'],
    });
  }

  async getInviteStats(userId: string): Promise<{ totalInvites: number; totalRewards: number; validInvites: number }> {
    const records = await this.inviteRecordsRepository.find({
      where: { inviterId: userId },
    });

    const totalInvites = records.length;
    const totalRewards = records.reduce((sum, r) => sum + r.rewardPoints, 0);
    const validInvites = records.filter(r => r.isFirstPurchase).length;

    return { totalInvites, totalRewards, validInvites };
  }

  async recordInvite(inviterId: string, invitedId: string): Promise<InviteRecord> {
    const existing = await this.inviteRecordsRepository.findOne({
      where: { inviterId, invitedId },
    });

    if (existing) {
      return existing;
    }

    const record = this.inviteRecordsRepository.create({
      inviterId,
      invitedId,
      rewardPoints: 30,
      isFirstPurchase: false,
    });

    return this.inviteRecordsRepository.save(record);
  }

  async markFirstPurchase(inviteId: string): Promise<void> {
    const record = await this.inviteRecordsRepository.findOne({ where: { id: inviteId } });
    if (!record) {
      throw new NotFoundException('邀请记录不存在');
    }

    if (!record.isFirstPurchase) {
      record.isFirstPurchase = true;
      record.firstPurchaseAt = new Date();
      record.rewardPoints += 20; // Additional reward for first purchase
      await this.inviteRecordsRepository.save(record);
    }
  }
}
