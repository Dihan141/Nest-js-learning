import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreatUserDto } from 'src/users/dto/CreateUserDto.dto';
import { UsersService } from 'src/users/users.service';
import { LoginDto } from './dto/LoginDto.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private useService: UsersService,
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  register(createUserDto: CreatUserDto) {
    return this.useService.create(createUserDto);
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = { sub: user.id, username: user.name };

    return {
      access_token: await this.jwt.signAsync(payload),
    };
  }
}
