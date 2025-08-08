import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { PreRegisteredService } from '../pre-registered/pre-registered.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly usersService: UsersService,
    private readonly preRegisteredService: PreRegisteredService,
  ) {}

 @Post('login')
login(@Body('email') email: string, @Body('password') password: string) {
  const normalizedEmail = (email ?? '').trim().toLowerCase();

  // ¿ya existe usuario creado?
  //const existingUser = this.usersService.findByEmail(normalizedEmail);
  //if (existingUser) {
    ///return { message: 'Login exitoso', user: existingUser };
  //}

  // Buscar en pre-registered
  //const preUser = this.preRegisteredService.findByEmail(normalizedEmail);
  //if (!preUser) {
    //throw new UnauthorizedException('Correo no autorizado');
  //}

  // (Opcional) validar status
  //if (preUser.status !== 'active') {
    //throw new UnauthorizedException('Usuario no activo o ya usado');
  //}

  // Validar contraseña
  //if (preUser.password !== password) {
    //throw new UnauthorizedException('Contraseña incorrecta');
  //}

  //const newUser = this.usersService.createFromPreRegistered(preUser, normalizedEmail);
  //this.preRegisteredService.markAsUsed(normalizedEmail);

  //Sreturn { message: 'Usuario creado y login exitoso', user: newUser };
}

}
