import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { GameSessionSchema } from './game-session.schema';
import { Repository } from 'typeorm';
import { EntityRepository } from '../../database/entity.repository';
import { GameSession } from '../GameSession';
import { GameSessionSchemaFactory } from './game-session.schema-factory';

@Injectable()
export class GameSessionWriteRepository extends EntityRepository<
  GameSessionSchema,
  GameSession
> {
  constructor(
    @InjectRepository(GameSessionSchema)
    gameSessionRepository: Repository<GameSessionSchema>,
    gameSessionSchemaFactory: GameSessionSchemaFactory
  ) {
    super(gameSessionRepository, gameSessionSchemaFactory);
  }
}
