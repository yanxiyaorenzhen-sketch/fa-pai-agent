import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Headers, OnModuleInit } from '@nestjs/common';
import { AdminService } from './admin.service';
import { 
  LoginDto, CreateAgentDto, UpdateAgentDto,
  CreateModelDto, UpdateModelDto, CreateSkillDto, UpdateSkillDto,
  CreateKnowledgeDto, UpdateKnowledgeDto, CreateFeedbackDto,
  ResolveFeedbackDto, PaginationDto, CategoryQueryDto
} from './dto/admin.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('admin')
export class AdminController implements OnModuleInit {
  constructor(private readonly adminService: AdminService) {}

  async onModuleInit() {
    await this.adminService.initDefaultAgents();
    await this.adminService.initDefaultSkills();
  }

  // ========== 认证 ==========
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.adminService.adminLogin(loginDto);
  }

  // ========== AI Agent管理 ==========
  @Get('agents')
  findAllAgents() {
    return this.adminService.findAllAgents();
  }

  @Get('agents/:id')
  findAgent(@Param('id') id: string) {
    return this.adminService.findAgentById(id);
  }

  @Post('agents')
  createAgent(@Body() createAgentDto: CreateAgentDto) {
    return this.adminService.createAgent(createAgentDto);
  }

  @Put('agents/:id')
  updateAgent(@Param('id') id: string, @Body() updateAgentDto: UpdateAgentDto) {
    return this.adminService.updateAgent(id, updateAgentDto);
  }

  @Delete('agents/:id')
  deleteAgent(@Param('id') id: string) {
    return this.adminService.deleteAgent(id);
  }

  // ========== AI Model管理 ==========
  @Get('models')
  findAllModels() {
    return this.adminService.findAllModels();
  }

  @Get('models/primary')
  findPrimaryModel() {
    return this.adminService.findPrimaryModel();
  }

  @Post('models')
  createModel(@Body() createModelDto: CreateModelDto) {
    return this.adminService.createModel(createModelDto);
  }

  @Put('models/:id')
  updateModel(@Param('id') id: string, @Body() updateModelDto: UpdateModelDto) {
    return this.adminService.updateModel(id, updateModelDto);
  }

  @Delete('models/:id')
  deleteModel(@Param('id') id: string) {
    return this.adminService.deleteModel(id);
  }

  // ========== Skill管理 ==========
  @Get('skills')
  findAllSkills(@Query() query: CategoryQueryDto) {
    return this.adminService.findAllSkills(query.category);
  }

  @Post('skills')
  createSkill(@Body() createSkillDto: CreateSkillDto) {
    return this.adminService.createSkill(createSkillDto);
  }

  @Put('skills/:id')
  updateSkill(@Param('id') id: string, @Body() updateSkillDto: UpdateSkillDto) {
    return this.adminService.updateSkill(id, updateSkillDto);
  }

  @Delete('skills/:id')
  deleteSkill(@Param('id') id: string) {
    return this.adminService.deleteSkill(id);
  }

  // ========== 知识库管理 ==========
  @Get('knowledge')
  findAllKnowledge(@Query() query: CategoryQueryDto) {
    return this.adminService.findAllKnowledge(query.category);
  }

  @Get('knowledge/search')
  searchKnowledge(@Query('keyword') keyword: string) {
    return this.adminService.searchKnowledge(keyword);
  }

  @Post('knowledge')
  createKnowledge(@Body() createKnowledgeDto: CreateKnowledgeDto) {
    return this.adminService.createKnowledge(createKnowledgeDto);
  }

  @Put('knowledge/:id')
  updateKnowledge(@Param('id') id: string, @Body() updateKnowledgeDto: UpdateKnowledgeDto) {
    return this.adminService.updateKnowledge(id, updateKnowledgeDto);
  }

  @Delete('knowledge/:id')
  deleteKnowledge(@Param('id') id: string) {
    return this.adminService.deleteKnowledge(id);
  }

  // ========== 反馈管理 ==========
  @Post('feedback')
  createFeedback(@Body() createFeedbackDto: CreateFeedbackDto) {
    return this.adminService.createFeedback(createFeedbackDto);
  }

  @Get('feedback')
  findAllFeedback(@Query() query: PaginationDto) {
    return this.adminService.findAllFeedback(query.page || 1, query.limit || 20);
  }

  @Post('feedback/:id/resolve')
  resolveFeedback(@Param('id') id: string, @Body() resolveFeedbackDto: ResolveFeedbackDto) {
    return this.adminService.resolveFeedback(id, resolveFeedbackDto.reply);
  }

  // ========== 统计 ==========
  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }
}
