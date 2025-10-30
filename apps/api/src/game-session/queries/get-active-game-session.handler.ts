import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetActiveGameSessionQuery } from './get-active-game-session.query';
import { GameSessionDto } from './game-session.dto';
import { GameSessionReadRepository } from '../db/game-session-read.repository';

@QueryHandler(GetActiveGameSessionQuery)
export class GetActiveGameSessionHandler
  implements IQueryHandler<GetActiveGameSessionQuery, GameSessionDto | null>
{
  constructor(
    private readonly gameSessionReadRepository: GameSessionReadRepository
  ) {}

  async execute(): Promise<GameSessionDto | null> {
    const gameSession =
      await this.gameSessionReadRepository.findActiveGameSession();
    return gameSession;
  }
}
