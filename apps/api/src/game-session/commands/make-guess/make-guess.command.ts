import { MakeGuessCommandDto } from './make-guess-command.dto';

export class MakeGuessCommand {
  constructor(public readonly dto: MakeGuessCommandDto) {}
}
