import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetUserByEmailQuery } from './get-user-by-email.query';
import { UserReadRepository } from '../db/user-read.repository';
import { UserDto } from './user.dto';

@QueryHandler(GetUserByEmailQuery)
export class GetUserByEmailHandler
  implements IQueryHandler<GetUserByEmailQuery>
{
  constructor(private readonly userRepository: UserReadRepository) {}

  async execute(query: GetUserByEmailQuery): Promise<UserDto | null> {
    const user = await this.userRepository.findByEmail(query.email);
    return user;
  }
}
