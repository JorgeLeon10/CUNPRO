import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { PreRegisteredService } from './pre-registered.service';
import { CreatePreRegisteredDto } from './dto/create-preregistered.dto';
import {
  UpdatePreRegisteredStatusDto,
  IncomingPreStatus,
} from './dto/update-preregistered-status.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/pre-registered')
export class PreRegisteredController {
  constructor(private readonly service: PreRegisteredService) {}

  @Post()
  async create(@Body() dto: CreatePreRegisteredDto, @Req() req: any) {
    const adminUserId: number = req?.user?.id ?? 1;
    return this.service.create(adminUserId, dto);
  }

  @Get()
  async list() {
    return this.service.list();
  }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number) {
    return this.service.get(id);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdatePreRegisteredStatusDto,
    @Req() req: any,
  ) {
    // Normalización robusta
    const map: Record<
      string,
      'PENDING' | 'INVITED' | 'ACCEPTED' | 'EXPIRED' | 'REVOKED'
    > = {
      PENDING: 'PENDING',
      INVITED: 'INVITED',
      APPROVED: 'ACCEPTED',
      ACCEPTED: 'ACCEPTED',
      EXPIRED: 'EXPIRED',
      REJECTED: 'REVOKED', // por si llegase
      REVOKED: 'REVOKED',
    };
    const normalized = map[body.status];
    if (!normalized) {
      throw new BadRequestException('Estado inválido');
    }

    const adminId: number | null = req?.user?.id ?? null;
    return this.service.updateStatus(id, normalized, adminId);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.delete(id);
  }
}
