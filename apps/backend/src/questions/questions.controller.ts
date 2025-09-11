// apps/backend/src/questions/questions.controller.ts
import { Controller, Get, Param,Inject, forwardRef } from '@nestjs/common';
import { QuestionsService } from './questions.service';


@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}


  @Get('module/:moduleId')
  findByModule(@Param('moduleId') moduleId: string) {
    return this.questionsService.findByModule(+moduleId);
  }
}
