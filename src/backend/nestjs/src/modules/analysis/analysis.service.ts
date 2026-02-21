import { Injectable, NotFoundException, BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Analysis } from './entities/analysis.entity';
import { CreateAnalysisDto, UpdateAnalysisDto } from './dto/analysis.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class AnalysisService {
  constructor(
    @InjectRepository(Analysis)
    private analysesRepository: Repository<Analysis>,
    private configService: ConfigService,
    private httpService: HttpService,
    private usersService: UsersService,
  ) {}

  async create(userId: string, createAnalysisDto: CreateAnalysisDto): Promise<Analysis> {
    const { propertyId, propertyAddress, sourceUrl, sourceType, pdfContent } = createAnalysisDto;

    // Check points balance
    const COST_PER_ANALYSIS = 50;
    const user = await this.usersService.findById(userId);
    
    // Check if user can use free report
    const canUseFree = await this.usersService.useFreeReport(userId);
    const pointsCost = canUseFree ? 0 : COST_PER_ANALYSIS;

    if (!canUseFree && user.points < COST_PER_ANALYSIS) {
      throw new BadRequestException('积分不足，请先充值');
    }

    // Deduct points if not using free report
    if (!canUseFree) {
      const deducted = await this.usersService.deductPoints(userId, COST_PER_ANALYSIS);
      if (!deducted) {
        throw new BadRequestException('积分扣除失败');
      }
    }

    // Create analysis record
    const analysis = this.analysesRepository.create({
      userId,
      propertyId,
      propertyAddress,
      status: 'pending',
      pointsCost,
      isUnlocked: canUseFree || user.points >= 100, // Unlock if VIP or used free
    });

    const savedAnalysis = await this.analysesRepository.save(analysis);

    // Trigger AI analysis async
    this.runAiAnalysis(savedAnalysis.id, { sourceUrl, sourceType, pdfContent }).catch(err => {
      console.error('AI analysis failed:', err);
    });

    return savedAnalysis;
  }

  async runAiAnalysis(analysisId: string, data: { sourceUrl?: string; sourceType?: string; pdfContent?: string }) {
    const aiServiceUrl = this.configService.get('aiService.url');
    
    try {
      // Update status to processing
      await this.analysesRepository.update(analysisId, { status: 'processing' });

      // Call AI service
      const response = await firstValueFrom(
        this.httpService.post(`${aiServiceUrl}/ai/comprehensive-analysis`, {
          analysisId,
          ...data,
        })
      );

      // Update with results
      await this.analysesRepository.update(analysisId, {
        status: 'completed',
        aiResults: response.data,
        summary: response.data.summary || '',
        fullReport: response.data.fullReport || '',
      });
    } catch (error) {
      console.error('AI Analysis Error:', error);
      await this.analysesRepository.update(analysisId, {
        status: 'failed',
        errorMessage: error.message || 'AI分析失败',
      });
    }
  }

  async findAll(userId: string, page = 1, limit = 10): Promise<{ data: Analysis[]; total: number }> {
    const [data, total] = await this.analysesRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['user'],
    });

    // Mask full report for locked analyses
    const maskedData = data.map(analysis => ({
      ...analysis,
      fullReport: analysis.isUnlocked ? analysis.fullReport : null,
    }));

    return { data: maskedData, total };
  }

  async findOne(id: string, userId: string): Promise<Analysis> {
    const analysis = await this.analysesRepository.findOne({
      where: { id, userId },
      relations: ['user'],
    });

    if (!analysis) {
      throw new NotFoundException('分析记录不存在');
    }

    return analysis;
  }

  async unlock(id: string, userId: string): Promise<Analysis> {
    const analysis = await this.findOne(id, userId);
    
    if (analysis.isUnlocked) {
      return analysis;
    }

    const COST_TO_UNLOCK = 50;
    const user = await this.usersService.findById(userId);

    if (user.points < COST_TO_UNLOCK) {
      throw new BadRequestException('积分不足，无法解锁完整报告');
    }

    const deducted = await this.usersService.deductPoints(userId, COST_TO_UNLOCK);
    if (!deducted) {
      throw new BadRequestException('积分扣除失败');
    }

    analysis.isUnlocked = true;
    analysis.pointsCost += COST_TO_UNLOCK;

    return this.analysesRepository.save(analysis);
  }

  async getAiResult(id: string, userId: string): Promise<any> {
    const analysis = await this.findOne(id, userId);
    
    if (!analysis.isUnlocked) {
      throw new BadRequestException('请先解锁完整报告');
    }

    return analysis.aiResults;
  }

  async retry(id: string, userId: string): Promise<Analysis> {
    const analysis = await this.findOne(id, userId);
    
    if (analysis.status !== 'failed') {
      throw new BadRequestException('只能重试失败的分析');
    }

    analysis.status = 'pending';
    analysis.errorMessage = null;
    await this.analysesRepository.save(analysis);

    // Re-trigger AI analysis
    this.runAiAnalysis(analysis.id, {}).catch(err => {
      console.error('AI analysis retry failed:', err);
    });

    return analysis;
  }

  async delete(id: string, userId: string): Promise<void> {
    const analysis = await this.findOne(id, userId);
    await this.analysesRepository.remove(analysis);
  }
}
