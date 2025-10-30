import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UsersQuery } from './users.query';
import { UserDto } from './user.dto';
import { UserReadRepository } from '../db/user-read.repository';
import { UserGameSessionReadRepository } from '../../game-session/db/user-game-session-read.repository';

@QueryHandler(UsersQuery)
export class UsersHandler implements IQueryHandler<UsersQuery, UserDto[]> {
  constructor(
    private readonly userReadRepository: UserReadRepository,
    private readonly userGameSessionReadRepository: UserGameSessionReadRepository
  ) {}

  async execute(): Promise<UserDto[]> {
    const users = await this.userReadRepository.findAll();
    const activeUserIds =
      await this.userGameSessionReadRepository.findAllActiveUserIds();

    return users.map((user) => ({
      ...user,
      isInGame: activeUserIds.includes(user.id),
    }));
  }
}
