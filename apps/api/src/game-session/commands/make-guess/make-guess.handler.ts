import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { MakeGuessCommand } from './make-guess.command';
import { MakeGuessResultDto } from './make-guess-result.dto';
import { GameSessionReadRepository } from '../../db/game-session-read.repository';
import { GameSessionWriteRepository } from '../../db/game-session-write.repository';
import { UserGameSessionReadRepository } from '../../db/user-game-session-read.repository';
import { UserGameSessionWriteRepository } from '../../db/user-game-session-write.repository';
import { GameSessionSchemaFactory } from '../../db/game-session.schema-factory';
import { UserGameSessionSchemaFactory } from '../../db/user-game-session.schema-factory';
import { GameSessionStatus } from '../../enums/game-session-status.enum';
import { UserGameSessionStatus } from '../../enums/user-game-session-status.enum';
import { GuessResult } from '../../enums/guess-result.enum';

@CommandHandler(MakeGuessCommand)
export class MakeGuessHandler
  implements ICommandHandler<MakeGuessCommand, MakeGuessResultDto>
{
  constructor(
    private readonly gameSessionReadRepository: GameSessionReadRepository,
    private readonly gameSessionWriteRepository: GameSessionWriteRepository,
    private readonly userGameSessionReadRepository: UserGameSessionReadRepository,
    private readonly userGameSessionWriteRepository: UserGameSessionWriteRepository,
    private readonly gameSessionSchemaFactory: GameSessionSchemaFactory,
    private readonly userGameSessionSchemaFactory: UserGameSessionSchemaFactory
  ) {}

  async execute(command: MakeGuessCommand): Promise<MakeGuessResultDto> {
    const { userId, gameSessionId, guess } = command.dto;

    // Fetch game session
    const gameSessionSchema =
      await this.gameSessionReadRepository.findById(gameSessionId);
    if (!gameSessionSchema) {
      throw new NotFoundException(
        `Game session with ID ${gameSessionId} not found`
      );
    }

    const gameSession =
      this.gameSessionSchemaFactory.createFromSchema(gameSessionSchema);
    if (!gameSession) {
      throw new NotFoundException('Game session not found');
    }

    // Check if game session is active
    if (gameSession.getStatus() !== GameSessionStatus.ACTIVE) {
      throw new BadRequestException('Game session is not active');
    }

    // Fetch user game session
    const userGameSessionSchema =
      await this.userGameSessionReadRepository.findByUserAndGameSession(
        userId,
        gameSessionId
      );

    if (!userGameSessionSchema) {
      throw new BadRequestException(
        'User has not joined this game session. Please join first.'
      );
    }

    const userGameSession =
      this.userGameSessionSchemaFactory.createFromSchema(
        userGameSessionSchema
      );

    if (!userGameSession) {
      throw new NotFoundException('User game session not found');
    }

    // Check if user game session is in progress
    if (userGameSession.getStatus() !== UserGameSessionStatus.IN_PROGRESS) {
      throw new BadRequestException('User game session is not in progress');
    }

    // Increment attempts
    userGameSession.incrementAttempts();

    // Validate guess
    const result = gameSession.validateGuess(guess);

    let gameCompleted = false;

    // If correct, mark game as completed and user as winner
    if (result === GuessResult.CORRECT) {
      gameSession.markAsCompleted(userId);
      userGameSession.markAsWon();
      gameCompleted = true;

      // Update game session in database
      await this.gameSessionWriteRepository.update(gameSession);
    }

    // Update user game session in database
    await this.userGameSessionWriteRepository.update(userGameSession);

    return {
      result,
      attempts: userGameSession.getAttempts(),
      gameCompleted,
    };
  }
}
