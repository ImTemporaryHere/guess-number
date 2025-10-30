import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TestingModule } from './testing/testing.module';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { GameSessionModule } from './game-session/game-session.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    AuthModule,
    TestingModule,
    UsersModule,
    GameSessionModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
