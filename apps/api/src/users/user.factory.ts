import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EntityFactory } from '../database/entity.factory';
import { User } from './User';
import { UserWriteRepository } from './db/user-write.repository';
import { UserCreatedEvent } from './events/user-created.event';

@Injectable()
export class UserFactory implements EntityFactory<User> {
  constructor(private readonly userWriteRepository: UserWriteRepository) {}

  async create(name: string, email: string): Promise<User> {
    const id = randomUUID();
    const user = new User(id, name, email);

    await this.userWriteRepository.create(user);
    user.apply(new UserCreatedEvent(user.getId()));
    return user;
  }
}
