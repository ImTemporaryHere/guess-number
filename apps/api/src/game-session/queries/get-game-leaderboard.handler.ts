import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetGameLeaderboardQuery } from './get-game-leaderboard.query';
import { UserGameSessionDto } from './user-game-session.dto';
import { UserGameSessionReadRepository } from '../db/user-game-session-read.repository';

@QueryHandler(GetGameLeaderboardQuery)
export class GetGameLeaderboardHandler
  implements IQueryHandler<GetGameLeaderboardQuery, UserGameSessionDto[]>
{
  constructor(
    private readonly userGameSessionReadRepository: UserGameSessionReadRepository
  ) {}

  async execute(query: GetGameLeaderboardQuery): Promise<UserGameSessionDto[]> {
    return this.userGameSessionReadRepository.findByGameSession(
      query.gameSessionId
    );
  }
}
