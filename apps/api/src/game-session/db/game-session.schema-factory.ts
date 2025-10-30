import { EntitySchemaFactory } from '../../database/entity-schema.factory';
import { GameSessionSchema } from './game-session.schema';
import { GameSession } from '../GameSession';

export class GameSessionSchemaFactory
  implements EntitySchemaFactory<GameSessionSchema, GameSession>
{
  create(entity: GameSession): GameSessionSchema {
    return {
      id: entity.getId(),
      targetNumber: entity.getTargetNumber(),
      status: entity.getStatus(),
      winnerId: entity.getWinnerId(),
      startedAt: entity.getStartedAt(),
      completedAt: entity.getCompletedAt(),
      minNumber: entity.getMinNumber(),
      maxNumber: entity.getMaxNumber(),
    };
  }

  createFromSchema(entitySchema: GameSessionSchema): GameSession | null {
    return new GameSession(
      entitySchema.id,
      entitySchema.targetNumber,
      entitySchema.status,
      entitySchema.winnerId,
      entitySchema.startedAt,
      entitySchema.completedAt,
      entitySchema.minNumber,
      entitySchema.maxNumber
    );
  }
}
