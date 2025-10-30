import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetUserQuery } from './get-user.query';
import { UserDto } from './user.dto';
import { UserReadRepository } from '../db/user-read.repository';
import { NotFoundException } from '@nestjs/common';
import { UserGameSessionReadRepository } from '../../game-session/db/user-game-session-read.repository';

@QueryHandler(GetUserQuery)
export class GetUserHandler implements IQueryHandler<GetUserQuery, UserDto> {
  constructor(
    private readonly userReadRepository: UserReadRepository,
    private readonly userGameSessionReadRepository: UserGameSessionReadRepository
  ) {}

  async execute(query: GetUserQuery): Promise<UserDto> {
    const user = await this.userReadRepository.findById(query.userId);

    if (!user) {
      throw new NotFoundException(`User with ID ${query.userId} not found`);
    }

    const activeSession =
      await this.userGameSessionReadRepository.findActiveByUserId(user.id);

    return {
      ...user,
      isInGame: !!activeSession,
    };
  }
}
