import { CreateUserCommandDto } from './create-user-command.dto';

export class CreateUserCommand {
  constructor(public readonly createUserCommand: CreateUserCommandDto) {}
}
