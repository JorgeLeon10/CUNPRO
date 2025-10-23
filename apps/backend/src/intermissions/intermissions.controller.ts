// apps/backend/src/intermissions/intermissions.controller.ts
import {
  Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { IntermissionsService } from './intermissions.service';
import { StartIntermissionDto } from './dto/start-intermission.dto';
import { AdvanceIntermissionDto } from './dto/advance-intermission.dto';

@UseGuards(JwtAuthGuard)
@Controller('intermissions')
export class IntermissionsController {
  constructor(private readonly inters: IntermissionsService) {}

  private uid(req: any) {
    return Number(req.user?.id ?? req.user?.userId ?? req.user?.sub);
  }

  @Post('start')
  start(@Req() req: any, @Body() dto: StartIntermissionDto) {
    return this.inters.start(this.uid(req), dto);
  }

  @Get(':subjectId/state')
  getState(@Req() req: any, @Param('subjectId', ParseIntPipe) subjectId: number) {
    return this.inters.getState(this.uid(req), subjectId);
  }

  @Post('advance')
  advance(@Req() req: any, @Body() dto: AdvanceIntermissionDto) {
    return this.inters.advance(this.uid(req), dto.subjectId, dto.step, dto.minigameId);
  }

  @Post('finish')
  finish(@Req() req: any, @Body('subjectId', ParseIntPipe) subjectId: number) {
    return this.inters.finish(this.uid(req), subjectId);
  }

  /** usado por el GlobalFlowGuard para redirigir si hay intermission activa */
  @Get('active')
  getActive(@Req() req: any) {
    return this.inters.getActive(this.uid(req));
  }
}
