import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EntityFactory } from '../database/entity.factory';
import { UserGameSession } from './UserGameSession';
import { UserGameSessionWriteRepository } from './db/user-game-session-write.repository';
import { UserGameSessionStatus } from './enums/user-game-session-status.enum';

@Injectable()
export class UserGameSessionFactory implements EntityFactory<UserGameSession> {
  constructor(
    private readonly userGameSessionWriteRepository: UserGameSessionWriteRepository
  ) {}

  async create(userId: string, gameSessionId: string): Promise<UserGameSession> {
    const id = randomUUID();

    const userGameSession = new UserGameSession(
      id,
      userId,
      gameSessionId,
      0, // attempts
      UserGameSessionStatus.IN_PROGRESS,
      new Date(), // startedAt
      null // completedAt
    );

    await this.userGameSessionWriteRepository.create(userGameSession);
    return userGameSession;
  }
}
