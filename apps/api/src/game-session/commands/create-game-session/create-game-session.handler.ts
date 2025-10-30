import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateGameSessionCommand } from './create-game-session.command';
import { GameSessionFactory } from '../../game-session.factory';

@CommandHandler(CreateGameSessionCommand)
export class CreateGameSessionHandler
  implements ICommandHandler<CreateGameSessionCommand, string>
{
  constructor(private readonly gameSessionFactory: GameSessionFactory) {}

  async execute(): Promise<string> {
    const gameSession = await this.gameSessionFactory.create();
    return gameSession.getId();
  }
}
