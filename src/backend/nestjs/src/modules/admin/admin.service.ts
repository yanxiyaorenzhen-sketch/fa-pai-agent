import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AdminUser, AiAgent, AiModel, Skill, KnowledgeBase, Feedback } from './entities/admin.entity';
import { 
  LoginDto, CreateAgentDto, UpdateAgentDto, 
  CreateModelDto, UpdateModelDto, CreateSkillDto,
  UpdateSkillDto, CreateKnowledgeDto, UpdateKnowledgeDto,
  CreateFeedbackDto, StatsDto 
} from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(AdminUser)
    private adminUserRepo: Repository<AdminUser>,
    @InjectRepository(AiAgent)
    private aiAgentRepo: Repository<AiAgent>,
    @InjectRepository(AiModel)
    private aiModelRepo: Repository<AiModel>,
    @InjectRepository(Skill)
    private skillRepo: Repository<Skill>,
    @InjectRepository(KnowledgeBase)
    private knowledgeRepo: Repository<KnowledgeBase>,
    @InjectRepository(Feedback)
    private feedbackRepo: Repository<Feedback>,
  ) {}

  // ========== 管理员登录 ==========
  async adminLogin(loginDto: LoginDto): Promise<{ token: string; user: any }> {
    const { username, password } = loginDto;
    
    const admin = await this.adminUserRepo.findOne({ where: { username } });
    if (!admin) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    if (!admin.isActive) {
      throw new UnauthorizedException('账号已被禁用');
    }

    // 生成简单的token（实际应使用JWT）
    const token = Buffer.from(`${admin.id}:${admin.username}`).toString('base64');
    
    return {
      token,
      user: { id: admin.id, username: admin.username, role: admin.role }
    };
  }

  // ========== AI Agent管理 ==========
  async createAgent(dto: CreateAgentDto): Promise<AiAgent> {
    const agent = this.aiAgentRepo.create(dto);
    return this.aiAgentRepo.save(agent);
  }

  async findAllAgents(): Promise<AiAgent[]> {
    return this.aiAgentRepo.find({ order: { priority: 'ASC', createdAt: 'DESC' } });
  }

  async findAgentById(id: string): Promise<AiAgent> {
    const agent = await this.aiAgentRepo.findOne({ where: { id } });
    if (!agent) throw new NotFoundException('智能体不存在');
    return agent;
  }

  async updateAgent(id: string, dto: UpdateAgentDto): Promise<AiAgent> {
    const agent = await this.findAgentById(id);
    Object.assign(agent, dto);
    return this.aiAgentRepo.save(agent);
  }

  async deleteAgent(id: string): Promise<void> {
    const agent = await this.findAgentById(id);
    await this.aiAgentRepo.remove(agent);
  }

  async initDefaultAgents(): Promise<void> {
    const existing = await this.aiAgentRepo.count();
    if (existing > 0) return;

    const defaultAgents = [
      {
        name: 'PDF解析专家',
        type: 'pdf_parser',
        systemPrompt: '你是一个专业的法院文件解析专家，擅长从PDF中提取房产地址、权属、查封、瑕疵等关键信息。',
        priority: 1,
        isActive: true,
        config: { timeout: 30, retryCount: 2 }
      },
      {
        name: '链接解析专家',
        type: 'link_parser',
        systemPrompt: '你是一个专业的法拍链接抓取专家，擅长从阿里/淘宝等平台抓取法拍房源信息。',
        priority: 2,
        isActive: true,
        config: { timeout: 30, retryCount: 2 }
      },
      {
        name: '风险评估专家',
        type: 'risk_assessment',
        systemPrompt: '你是一个专业的法拍风险评估专家，擅长分析房产的风险等级、过户可行性、腾退难度等。',
        priority: 3,
        isActive: true,
        config: { timeout: 60, retryCount: 2 }
      },
      {
        name: '估值测算专家',
        type: 'valuation',
        systemPrompt: '你是一个专业的房产估值专家，擅长估算法拍房的成交价区间、银行估值、可贷款额度。',
        priority: 4,
        isActive: true,
        config: { timeout: 60, retryCount: 2 }
      },
      {
        name: '竞拍策略专家',
        type: 'bidding_strategy',
        systemPrompt: '你是一个专业的竞拍策略专家，擅长制定出价策略、推荐心理价位、分析出价时机。',
        priority: 5,
        isActive: true,
        config: { timeout: 60, retryCount: 2 }
      },
      {
        name: '税费计算专家',
        type: 'tax_calculation',
        systemPrompt: '你是一个专业的税费计算专家，擅长计算法拍房的各项税费包括契税、增值税、个人所得税等。',
        priority: 6,
        isActive: true,
        config: { timeout: 30, retryCount: 2 }
      },
    ];

    for (const agent of defaultAgents) {
      await this.aiAgentRepo.save(this.aiAgentRepo.create(agent));
    }
  }

  // ========== AI Model管理 ==========
  async createModel(dto: CreateModelDto): Promise<AiModel> {
    // 如果设为primary，取消其他primary
    if (dto.isPrimary) {
      await this.aiModelRepo.update({}, { isPrimary: false });
    }
    const model = this.aiModelRepo.create(dto);
    return this.aiModelRepo.save(model);
  }

  async findAllModels(): Promise<AiModel[]> {
    return this.aiModelRepo.find({ order: { isPrimary: 'DESC', createdAt: 'DESC' } });
  }

  async findPrimaryModel(): Promise<AiModel | null> {
    return this.aiModelRepo.findOne({ where: { isPrimary: true, isActive: true } });
  }

  async updateModel(id: string, dto: UpdateModelDto): Promise<AiModel> {
    if (dto.isPrimary) {
      await this.aiModelRepo.update({}, { isPrimary: false });
    }
    const model = await this.aiModelRepo.findOne({ where: { id } });
    if (!model) throw new NotFoundException('模型不存在');
    Object.assign(model, dto);
    return this.aiModelRepo.save(model);
  }

  async deleteModel(id: string): Promise<void> {
    const model = await this.aiModelRepo.findOne({ where: { id } });
    if (!model) throw new NotFoundException('模型不存在');
    await this.aiModelRepo.remove(model);
  }

  // ========== Skill管理 ==========
  async createSkill(dto: CreateSkillDto): Promise<Skill> {
    const skill = this.skillRepo.create(dto);
    return this.skillRepo.save(skill);
  }

  async findAllSkills(category?: string): Promise<Skill[]> {
    const where = category ? { category, isActive: true } : { isActive: true };
    return this.skillRepo.find({ where, order: { category: 'ASC', name: 'ASC' } });
  }

  async updateSkill(id: string, dto: UpdateSkillDto): Promise<Skill> {
    const skill = await this.skillRepo.findOne({ where: { id } });
    if (!skill) throw new NotFoundException('Skill不存在');
    Object.assign(skill, dto);
    return this.skillRepo.save(skill);
  }

  async deleteSkill(id: string): Promise<void> {
    const skill = await this.skillRepo.findOne({ where: { id } });
    if (!skill) throw new NotFoundException('Skill不存在');
    await this.skillRepo.remove(skill);
  }

  async initDefaultSkills(): Promise<void> {
    const existing = await this.skillRepo.count();
    if (existing > 0) return;

    const defaultSkills = [
      // 数据提取类
      { name: 'PDF文本提取', category: 'data_extraction', description: '从PDF文件中提取文本内容', isActive: true },
      { name: '图片OCR', category: 'data_extraction', description: '识别图片中的文字', isActive: true },
      { name: '法拍房源信息提取', category: 'data_extraction', description: '从法拍页面提取房源关键信息', isActive: true },
      { name: '法院文件关键词识别', category: 'data_extraction', description: '识别法院文件中的关键字段', isActive: true },
      // 链接处理类
      { name: '链接校验', category: 'link_processing', description: '验证法拍链接有效性', isActive: true },
      { name: '网页抓取', category: 'link_processing', description: '抓取公开的法拍房源网页', isActive: true },
      // 计算分析类
      { name: '溢价率分析', category: 'calculation', description: '分析法拍溢价率', isActive: true },
      { name: '银行估值模型', category: 'calculation', description: '银行估值计算', isActive: true },
      { name: '心理价位测算', category: 'calculation', description: '测算竞拍心理价位', isActive: true },
      { name: '税费公式计算', category: 'calculation', description: '计算各项税费', isActive: true },
      { name: '区域税率查询', category: 'calculation', description: '查询各地税费政策', isActive: true },
      // 规则匹配类
      { name: '风险规则匹配', category: 'rule_matching', description: '匹配风险评估规则', isActive: true },
      { name: '权属校验', category: 'rule_matching', description: '校验房产权属状态', isActive: true },
      { name: '腾退难度评估', category: 'rule_matching', description: '评估房屋腾退难度', isActive: true },
      // 交互辅助类
      { name: '报告生成', category: 'interaction', description: '生成分析报告', isActive: true },
      { name: '消息推送', category: 'interaction', description: '推送分析进度', isActive: true },
      { name: '积分扣费', category: 'interaction', description: '积分扣除管理', isActive: true },
    ];

    for (const skill of defaultSkills) {
      await this.skillRepo.save(this.skillRepo.create(skill));
    }
  }

  // ========== 知识库管理 ==========
  async createKnowledge(dto: CreateKnowledgeDto): Promise<KnowledgeBase> {
    const knowledge = this.knowledgeRepo.create(dto);
    return this.knowledgeRepo.save(knowledge);
  }

  async findAllKnowledge(category?: string): Promise<KnowledgeBase[]> {
    const where = category ? { category, isActive: true } : { isActive: true };
    return this.knowledgeRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  async searchKnowledge(keyword: string): Promise<KnowledgeBase[]> {
    return this.knowledgeRepo
      .createQueryBuilder('kb')
      .where('kb.isActive = :isActive', { isActive: true })
      .andWhere('(kb.title LIKE :keyword OR kb.content LIKE :keyword)', { keyword: `%${keyword}%` })
      .getMany();
  }

  async updateKnowledge(id: string, dto: UpdateKnowledgeDto): Promise<KnowledgeBase> {
    const knowledge = await this.knowledgeRepo.findOne({ where: { id } });
    if (!knowledge) throw new NotFoundException('知识条目不存在');
    Object.assign(knowledge, dto);
    return this.knowledgeRepo.save(knowledge);
  }

  async deleteKnowledge(id: string): Promise<void> {
    const knowledge = await this.knowledgeRepo.findOne({ where: { id } });
    if (!knowledge) throw new NotFoundException('知识条目不存在');
    await this.knowledgeRepo.remove(knowledge);
  }

  // ========== 反馈管理 ==========
  async createFeedback(dto: CreateFeedbackDto): Promise<Feedback> {
    const feedback = this.feedbackRepo.create(dto);
    return this.feedbackRepo.save(feedback);
  }

  async findAllFeedback(page = 1, limit = 20): Promise<{ data: Feedback[]; total: number }> {
    const [data, total] = await this.feedbackRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  async resolveFeedback(id: string, reply: string): Promise<Feedback> {
    const feedback = await this.feedbackRepo.findOne({ where: { id } });
    if (!feedback) throw new NotFoundException('反馈不存在');
    feedback.isResolved = true;
    feedback.adminReply = { reply, resolvedAt: new Date() };
    return this.feedbackRepo.save(feedback);
  }

  // ========== 运营统计 ==========
  async getStats(): Promise<StatsDto> {
    // 用户统计
    const userCount = await this.adminUserRepo.count();
    
    // 简单的统计（实际需要查询各业务表）
    return {
      totalUsers: userCount,
      activeUsers: userCount,
      totalAnalyses: 0,
      avgAnalysisTime: 0,
      accuracy: 0,
      totalRevenue: 0,
      todayAnalyses: 0,
      todayRevenue: 0,
    };
  }
}
