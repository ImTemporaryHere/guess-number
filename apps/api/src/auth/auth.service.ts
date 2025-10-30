import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserSchema } from '../users/db/user.schema';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserSchema)
    private readonly userRepository: Repository<UserSchema>,
    private readonly jwtService: JwtService
  ) {}

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    // Find or create user
    let user = await this.userRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      // Auto-create user on first login
      user = this.userRepository.create({
        id: randomUUID(),
        name: loginDto.name,
        email: loginDto.email,
      });
      await this.userRepository.save(user);
    } else {
      // Update name if changed
      if (user.name !== loginDto.name) {
        user.name = loginDto.name;
        await this.userRepository.save(user);
      }
    }

    // Generate JWT token
    const payload = { sub: user.id, email: user.email, name: user.name };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isInGame: false,
      },
    };
  }

  async validateUser(userId: string): Promise<UserSchema> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }
}

