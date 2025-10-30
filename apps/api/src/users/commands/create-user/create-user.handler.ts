import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';

import { CreateUserCommand } from './create-user.command';
import { UserFactory } from '../../user.factory';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    private readonly userFactory: UserFactory,
    private readonly eventPublisher: EventPublisher
  ) {}

  async execute({ createUserCommand }: CreateUserCommand): Promise<void> {
    const { name, email } = createUserCommand;
    const camper = this.eventPublisher.mergeObjectContext(
      await this.userFactory.create(name, email)
    );
    camper.commit();
  }
}
