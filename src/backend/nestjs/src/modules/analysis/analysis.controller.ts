import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AnalysisService } from './analysis.service';
import { CreateAnalysisDto, AiAnalysisQueryDto } from './dto/analysis.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('analysis')
@UseGuards(JwtAuthGuard)
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  create(@Request() req, @Body() createAnalysisDto: CreateAnalysisDto) {
    return this.analysisService.create(req.user.id, createAnalysisDto);
  }

  @Get()
  findAll(@Request() req, @Query() query: AiAnalysisQueryDto) {
    return this.analysisService.findAll(req.user.id, query.page || 1, query.limit || 10);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.analysisService.findOne(id, req.user.id);
  }

  @Post(':id/unlock')
  @HttpCode(HttpStatus.OK)
  unlock(@Request() req, @Param('id') id: string) {
    return this.analysisService.unlock(id, req.user.id);
  }

  @Get(':id/result')
  getAiResult(@Request() req, @Param('id') id: string) {
    return this.analysisService.getAiResult(id, req.user.id);
  }

  @Post(':id/retry')
  @HttpCode(HttpStatus.ACCEPTED)
  retry(@Request() req, @Param('id') id: string) {
    return this.analysisService.retry(id, req.user.id);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.analysisService.delete(id, req.user.id);
  }
}
