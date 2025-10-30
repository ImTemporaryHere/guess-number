import { Injectable } from '@nestjs/common';
import { EntityRepository } from '../../database/entity.repository';
import { UserSchema } from './user.schema';
import { User } from '../User';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserSchemaFactory } from './user.schema-factory';

@Injectable()
export class UserWriteRepository extends EntityRepository<UserSchema, User> {
  constructor(
    @InjectRepository(UserSchema) customersRepository: Repository<UserSchema>,
    userSchemaFactory: UserSchemaFactory
  ) {
    super(customersRepository, userSchemaFactory);
  }
}
