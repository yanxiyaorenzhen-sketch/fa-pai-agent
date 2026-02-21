import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AdminUser, AiAgent, AiModel, Skill, KnowledgeBase, Feedback } from './entities/admin.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AdminUser, AiAgent, AiModel, Skill, KnowledgeBase, Feedback])],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
