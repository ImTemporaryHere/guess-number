import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserGameSessionSchema } from './user-game-session.schema';
import { Repository } from 'typeorm';
import { EntityRepository } from '../../database/entity.repository';
import { UserGameSession } from '../UserGameSession';
import { UserGameSessionSchemaFactory } from './user-game-session.schema-factory';

@Injectable()
export class UserGameSessionWriteRepository extends EntityRepository<
  UserGameSessionSchema,
  UserGameSession
> {
  constructor(
    @InjectRepository(UserGameSessionSchema)
    userGameSessionRepository: Repository<UserGameSessionSchema>,
    userGameSessionSchemaFactory: UserGameSessionSchemaFactory
  ) {
    super(userGameSessionRepository, userGameSessionSchemaFactory);
  }
}
