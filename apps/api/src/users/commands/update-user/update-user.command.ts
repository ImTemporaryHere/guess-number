import { UpdateUserCommandDto } from './update-user-command.dto';

export class UpdateUserCommand {
  constructor(public readonly updateUserDto: UpdateUserCommandDto) {}
}
