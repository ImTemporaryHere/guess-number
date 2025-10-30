import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UsersQuery } from './users.query';
import { UserDto } from './user.dto';
import { UserReadRepository } from '../db/user-read.repository';

@QueryHandler(UsersQuery)
export class UsersHandler implements IQueryHandler<UsersQuery, UserDto[]> {
  constructor(private readonly userReadRepository: UserReadRepository) {}

  async execute(): Promise<UserDto[]> {
    return this.userReadRepository.findAll();
  }
}
