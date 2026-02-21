import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MemberService } from './member.service';
import { MemberController } from './member.controller';
import { PointRecord, InviteRecord } from './entities/member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PointRecord, InviteRecord])],
  controllers: [MemberController],
  providers: [MemberService],
  exports: [MemberService],
})
export class MemberModule {}
