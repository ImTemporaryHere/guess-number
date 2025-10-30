import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { UserEventHandlers } from './events';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserSchema } from './db/user.schema';
import { UserWriteRepository } from './db/user-write.repository';
import { UserSchemaFactory } from './db/user.schema-factory';

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([UserSchema])],

  providers: [
    UserWriteRepository,
    UserWriteRepository,
    UserSchemaFactory,
    ...UserEventHandlers,
  ],
})
export class UsersModule {}
