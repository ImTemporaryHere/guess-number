import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { GetUserByEmailQuery } from '../users/queries/get-user-by-email.query';
import { GetUserQuery } from '../users/queries/get-user.query';
import { CreateUserCommand } from '../users/commands/create-user/create-user.command';
import { UpdateUserCommand } from '../users/commands/update-user/update-user.command';
import { UserDto } from '../users/queries/user.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly jwtService: JwtService
  ) {}

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    // Query: Find existing user by email
    let user = await this.queryBus.execute<GetUserByEmailQuery, UserDto | null>(
      new GetUserByEmailQuery(loginDto.email)
    );

    if (!user) {
      // Command: Create new user (following DDD pattern)
      const userId = await this.commandBus.execute<CreateUserCommand, string>(
        new CreateUserCommand({
          name: loginDto.name,
          email: loginDto.email,
        })
      );

      // Query: Fetch the newly created user
      user = await this.queryBus.execute<GetUserQuery, UserDto>(
        new GetUserQuery(userId)
      );
    } else {
      // Command: Update name if changed (following DDD pattern)
      if (user.name !== loginDto.name) {
        await this.commandBus.execute(
          new UpdateUserCommand({
            userId: user.id,
            name: loginDto.name,
          })
        );
        user.name = loginDto.name; // Update local reference
      }
    }

    // Generate JWT token (Auth domain responsibility)
    const payload = { sub: user.id, email: user.email, name: user.name };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isInGame: user.isInGame,
      },
    };
  }

  async validateUser(userId: string): Promise<UserDto> {
    const user = await this.queryBus.execute<GetUserQuery, UserDto>(
      new GetUserQuery(userId)
    );

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }
}

