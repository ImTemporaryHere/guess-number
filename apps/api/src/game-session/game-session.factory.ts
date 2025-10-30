import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { EntityFactory } from '../database/entity.factory';
import { GameSession } from './GameSession';
import { GameSessionWriteRepository } from './db/game-session-write.repository';
import { GameSessionStatus } from './enums/game-session-status.enum';

@Injectable()
export class GameSessionFactory implements EntityFactory<GameSession> {
  constructor(
    private readonly gameSessionWriteRepository: GameSessionWriteRepository,
    private readonly configService: ConfigService
  ) {}

  async create(): Promise<GameSession> {
    const id = randomUUID();
    const minNumber = this.configService.get<number>('GAME_MIN_NUMBER', 1);
    const maxNumber = this.configService.get<number>('GAME_MAX_NUMBER', 100);

    // Generate random number between min and max (inclusive)
    const targetNumber =
      Math.floor(Math.random() * (maxNumber - minNumber + 1)) + minNumber;

    const gameSession = new GameSession(
      id,
      targetNumber,
      GameSessionStatus.ACTIVE,
      null, // winnerId
      new Date(), // startedAt
      null, // completedAt
      minNumber,
      maxNumber
    );

    await this.gameSessionWriteRepository.create(gameSession);
    return gameSession;
  }
}
