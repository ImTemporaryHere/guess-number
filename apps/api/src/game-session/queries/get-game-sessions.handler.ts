import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetGameSessionsQuery } from './get-game-sessions.query';
import { GameSessionDto } from './game-session.dto';
import { GameSessionReadRepository } from '../db/game-session-read.repository';

@QueryHandler(GetGameSessionsQuery)
export class GetGameSessionsHandler
  implements IQueryHandler<GetGameSessionsQuery, GameSessionDto[]>
{
  constructor(
    private readonly gameSessionReadRepository: GameSessionReadRepository
  ) {}

  async execute(): Promise<GameSessionDto[]> {
    return this.gameSessionReadRepository.findAll();
  }
}
