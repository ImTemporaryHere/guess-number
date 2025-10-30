import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { GameSessionSchema } from './game-session.schema';
import { Repository } from 'typeorm';
import { GameSessionStatus } from '../enums/game-session-status.enum';

@Injectable()
export class GameSessionReadRepository {
  constructor(
    @InjectRepository(GameSessionSchema)
    private readonly gameSessionRepository: Repository<GameSessionSchema>
  ) {}

  async findById(id: string): Promise<GameSessionSchema | null> {
    return this.gameSessionRepository.findOneBy({ id } as any);
  }

  async findAll(): Promise<GameSessionSchema[]> {
    return this.gameSessionRepository.find({
      order: { startedAt: 'DESC' },
    });
  }

  async findActiveGameSession(): Promise<GameSessionSchema | null> {
    return this.gameSessionRepository.findOne({
      where: { status: GameSessionStatus.ACTIVE } as any,
      order: { startedAt: 'DESC' },
    });
  }
}
