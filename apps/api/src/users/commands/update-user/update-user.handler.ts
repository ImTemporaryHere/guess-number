import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateUserCommand } from './update-user.command';
import { UserWriteRepository } from '../../db/user-write.repository';
import { UserFactory } from '../../user.factory';

@CommandHandler(UpdateUserCommand)
export class UpdateUserHandler implements ICommandHandler<UpdateUserCommand> {
  constructor(
    private readonly userWriteRepository: UserWriteRepository,
    private readonly userFactory: UserFactory
  ) {}

  async execute(command: UpdateUserCommand): Promise<void> {
    const { userId, name } = command.updateUserDto;

    // Load existing user from repository
    const userSchema = await this.userWriteRepository.findOneById(userId);
    if (!userSchema) {
      throw new Error('User not found');
    }

    // Recreate domain entity
    const user = this.userFactory.reconstitute(userSchema);

    // Update name
    user.name = name;

    // Persist changes
    await this.userWriteRepository.save(user);
  }
}
