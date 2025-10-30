import { JoinGameSessionCommandDto } from './join-game-session-command.dto';

export class JoinGameSessionCommand {
  constructor(public readonly dto: JoinGameSessionCommandDto) {}
}
