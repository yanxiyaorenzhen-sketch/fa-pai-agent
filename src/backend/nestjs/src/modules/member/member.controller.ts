import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { MemberService } from './member.service';
import { PointRecordQueryDto, InviteDto } from './dto/member.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('member')
@UseGuards(JwtAuthGuard)
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @Get('points')
  getPointRecords(@Request() req, @Query() query: PointRecordQueryDto) {
    return this.memberService.getPointRecords(req.user.id, query.page || 1, query.limit || 20);
  }

  @Get('invites')
  getInviteRecords(@Request() req) {
    return this.memberService.getInviteRecords(req.user.id);
  }

  @Get('invite-stats')
  getInviteStats(@Request() req) {
    return this.memberService.getInviteStats(req.user.id);
  }
}
