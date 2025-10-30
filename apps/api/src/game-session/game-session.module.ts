import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { GameSessionSchema } from './db/game-session.schema';
import { UserGameSessionSchema } from './db/user-game-session.schema';
import { GameSessionController } from './game-session.controller';

// Repositories
import { GameSessionWriteRepository } from './db/game-session-write.repository';
import { GameSessionReadRepository } from './db/game-session-read.repository';
import { UserGameSessionWriteRepository } from './db/user-game-session-write.repository';
import { UserGameSessionReadRepository } from './db/user-game-session-read.repository';

// Schema Factories
import { GameSessionSchemaFactory } from './db/game-session.schema-factory';
import { UserGameSessionSchemaFactory } from './db/user-game-session.schema-factory';

// Entity Factories
import { GameSessionFactory } from './game-session.factory';
import { UserGameSessionFactory } from './user-game-session.factory';

// Command Handlers
import { CreateGameSessionHandler } from './commands/create-game-session/create-game-session.handler';
import { JoinGameSessionHandler } from './commands/join-game-session/join-game-session.handler';
import { MakeGuessHandler } from './commands/make-guess/make-guess.handler';

// Query Handlers
import { GetGameSessionHandler } from './queries/get-game-session.handler';
import { GetActiveGameSessionHandler } from './queries/get-active-game-session.handler';
import { GetGameSessionsHandler } from './queries/get-game-sessions.handler';
import { GetGameLeaderboardHandler } from './queries/get-game-leaderboard.handler';

const CommandHandlers = [
  CreateGameSessionHandler,
  JoinGameSessionHandler,
  MakeGuessHandler,
];

const QueryHandlers = [
  GetGameSessionHandler,
  GetActiveGameSessionHandler,
  GetGameSessionsHandler,
  GetGameLeaderboardHandler,
];

@Module({
  imports: [
    CqrsModule,
    ConfigModule,
    TypeOrmModule.forFeature([GameSessionSchema, UserGameSessionSchema]),
  ],
  controllers: [GameSessionController],
  providers: [
    // Repositories
    GameSessionWriteRepository,
    GameSessionReadRepository,
    UserGameSessionWriteRepository,
    UserGameSessionReadRepository,
    // Schema Factories
    GameSessionSchemaFactory,
    UserGameSessionSchemaFactory,
    // Entity Factories
    GameSessionFactory,
    UserGameSessionFactory,
    // Handlers
    ...CommandHandlers,
    ...QueryHandlers,
  ],
  exports: [UserGameSessionReadRepository],
})
export class GameSessionModule {}
