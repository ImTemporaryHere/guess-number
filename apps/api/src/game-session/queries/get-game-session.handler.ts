import { NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetGameSessionQuery } from './get-game-session.query';
import { GameSessionDto } from './game-session.dto';
import { GameSessionReadRepository } from '../db/game-session-read.repository';

@QueryHandler(GetGameSessionQuery)
export class GetGameSessionHandler
  implements IQueryHandler<GetGameSessionQuery, GameSessionDto>
{
  constructor(
    private readonly gameSessionReadRepository: GameSessionReadRepository
  ) {}

  async execute(query: GetGameSessionQuery): Promise<GameSessionDto> {
    const gameSession = await this.gameSessionReadRepository.findById(
      query.gameSessionId
    );

    if (!gameSession) {
      throw new NotFoundException(
        `Game session with ID ${query.gameSessionId} not found`
      );
    }

    return gameSession;
  }
}
