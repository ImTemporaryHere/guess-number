import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserGameSessionSchema } from './user-game-session.schema';
import { Repository } from 'typeorm';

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
}
