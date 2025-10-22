// src/admin/users/admin-users.controller.ts
import {
  Controller, Get, UseGuards, Req, Query,
  Param, Patch, Body, ParseIntPipe, UsePipes, ValidationPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/roles.decorator';
import { AdminUsersService } from './admin-users.service';
import { Request } from 'express';
import { ListUsersDto } from './dto/list-users.dto';
import { UpdateRoleDto } from './dto/update-role.dto';


@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/users')
export class AdminUsersController {
  constructor(private readonly svc: AdminUsersService) {}

  @Get('health')
  health() { return { ok: true }; }

  @Get('secure-ping')
  securePing(@Req() req: Request) {
    return { ok: true, user: (req as any).user };
  }

  @Get()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  list(@Query() query: ListUsersDto) {
    return this.svc.list(query);
  }

  @Get(':id')
  getOne(@Param('id', ParseIntPipe) id: number) {
    return this.svc.getOne(id);
  }

  @Patch(':id/role')
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ValidationPipe({ transform: true, whitelist: true })) dto: UpdateRoleDto,
  ) {
    return this.svc.updateRole(id, dto.role);
  }

  @Patch(':id/disable')
  disable(@Param('id', ParseIntPipe) id: number) {
    return this.svc.disable(id);
  }
}
