import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { PreRegisteredService } from '../pre-registered/pre-registered.service';
import { LoginDto } from './dto/login.dto'; // 👈 usa el DTO del paso 1

@Controller('auth')
export class AuthController {
  constructor(
    private readonly usersService: UsersService,
    private readonly preRegisteredService: PreRegisteredService,
  ) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    const email = (dto.email ?? '').trim().toLowerCase();
    const password = dto.password;

    // 1) validar credenciales contra pre-registered
    const allowed = this.preRegisteredService.isAllowed(email, password);
    if (!allowed) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 2) traer perfil mock desde UsersService
    const user = this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException(
        'Usuario no encontrado en UsersService (mock)',
      );
    }

    // 3) responder
    return { message: 'Login exitoso', user };
  }
}
