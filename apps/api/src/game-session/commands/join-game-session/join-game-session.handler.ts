import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JoinGameSessionCommand } from './join-game-session.command';
import { UserGameSessionFactory } from '../../user-game-session.factory';
import { GameSessionReadRepository } from '../../db/game-session-read.repository';
import { UserGameSessionReadRepository } from '../../db/user-game-session-read.repository';
import { GameSessionStatus } from '../../enums/game-session-status.enum';

@CommandHandler(JoinGameSessionCommand)
export class JoinGameSessionHandler
  implements ICommandHandler<JoinGameSessionCommand, string>
{
  constructor(
    private readonly userGameSessionFactory: UserGameSessionFactory,
    private readonly gameSessionReadRepository: GameSessionReadRepository,
    private readonly userGameSessionReadRepository: UserGameSessionReadRepository
  ) {}

  async execute(command: JoinGameSessionCommand): Promise<string> {
    const { userId, gameSessionId } = command.dto;

    // Check if game session exists
    const gameSession =
      await this.gameSessionReadRepository.findById(gameSessionId);
    if (!gameSession) {
      throw new NotFoundException(
        `Game session with ID ${gameSessionId} not found`
      );
    }

    // Check if game session is active
    if (gameSession.status !== GameSessionStatus.ACTIVE) {
      throw new BadRequestException('Game session is not active');
    }

    // Check if user is already in any active game session
    const activeUserGameSession =
      await this.userGameSessionReadRepository.findActiveByUserId(userId);

    if (activeUserGameSession) {
      throw new ConflictException(
        'User is already in an active game session'
      );
    }

    // Check if user already joined this game session
    const existingUserGameSession =
      await this.userGameSessionReadRepository.findByUserAndGameSession(
        userId,
        gameSessionId
      );

    if (existingUserGameSession) {
      throw new ConflictException(
        'User has already joined this game session'
      );
    }

    // Create user game session
    const userGameSession = await this.userGameSessionFactory.create(
      userId,
      gameSessionId
    );

    return userGameSession.getId();
  }
}
