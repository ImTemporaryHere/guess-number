import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { UserEventHandlers } from './events';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserSchema } from './db/user.schema';
import { UserWriteRepository } from './db/user-write.repository';
import { UserReadRepository } from './db/user-read.repository';
import { UserSchemaFactory } from './db/user.schema-factory';
import { UsersController } from './users.controller';
import { CreateUserHandler } from './commands/create-user/create-user.handler';
import { UpdateUserHandler } from './commands/update-user/update-user.handler';
import { GetUserHandler } from './queries/get-user.handler';
import { GetUserByEmailHandler } from './queries/get-user-by-email.handler';
import { UsersHandler } from './queries/users.handler';
import { UserFactory } from './user.factory';
import { GameSessionModule } from '../game-session/game-session.module';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([UserSchema]),
    GameSessionModule,
  ],
  controllers: [UsersController],
  providers: [
    UserWriteRepository,
    UserReadRepository,
    UserSchemaFactory,
    UserFactory,
    CreateUserHandler,
    UpdateUserHandler,
    GetUserHandler,
    GetUserByEmailHandler,
    UsersHandler,
    ...UserEventHandlers,
  ],
  exports: [CqrsModule], // Export CqrsModule so AuthModule can use CommandBus/QueryBus
})
export class UsersModule {}
