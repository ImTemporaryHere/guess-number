import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserGameSessionSchema } from './user-game-session.schema';
import { Repository } from 'typeorm';
import { UserGameSessionStatus } from '../enums/user-game-session-status.enum';

@Injectable()
export class UserGameSessionReadRepository {
  constructor(
    @InjectRepository(UserGameSessionSchema)
    private readonly userGameSessionRepository: Repository<UserGameSessionSchema>
  ) {}

  async findById(id: string): Promise<UserGameSessionSchema | null> {
    return this.userGameSessionRepository.findOneBy({ id } as any);
  }

  async findByUserAndGameSession(
    userId: string,
    gameSessionId: string
  ): Promise<UserGameSessionSchema | null> {
    return this.userGameSessionRepository.findOne({
      where: { userId, gameSessionId } as any,
    });
  }

  async findByGameSession(
    gameSessionId: string
  ): Promise<UserGameSessionSchema[]> {
    return this.userGameSessionRepository.find({
      where: { gameSessionId } as any,
      order: { attempts: 'ASC', completedAt: 'ASC' },
    });
  }

  async findActiveByUserId(userId: string): Promise<UserGameSessionSchema | null> {
    return this.userGameSessionRepository.findOne({
      where: { userId, status: UserGameSessionStatus.IN_PROGRESS } as any,
    });
  }

  async findAllActiveUserIds(): Promise<string[]> {
    const activeSessions = await this.userGameSessionRepository.find({
      where: { status: UserGameSessionStatus.IN_PROGRESS } as any,
      select: ['userId'],
    });
    return [...new Set(activeSessions.map((session) => session.userId))];
  }
}
