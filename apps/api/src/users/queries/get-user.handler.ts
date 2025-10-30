import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetUserQuery } from './get-user.query';
import { UserDto } from './user.dto';
import { UserReadRepository } from '../db/user-read.repository';
import { NotFoundException } from '@nestjs/common';

@QueryHandler(GetUserQuery)
export class GetUserHandler implements IQueryHandler<GetUserQuery, UserDto> {
  constructor(private readonly userReadRepository: UserReadRepository) {}

  async execute(query: GetUserQuery): Promise<UserDto> {
    const user = await this.userReadRepository.findById(query.userId);

    if (!user) {
      throw new NotFoundException(`User with ID ${query.userId} not found`);
    }

    return user;
  }
}
