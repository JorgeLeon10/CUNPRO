import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { CreateResultDto } from './dto/create-result.dto';
import { ResultsService } from './results.service';

@Controller('results')
export class ResultsController {
  constructor(private readonly resultsService: ResultsService) {}

  @Post()
  create(@Body() dto: CreateResultDto) {
    return this.resultsService.create(dto);
  }

  @Get('user/:userId')
  getHistory(@Param('userId') userId: string) {
    return this.resultsService.getUserHistory(userId);
  }
}
