import { EntitySchemaFactory } from '../../database/entity-schema.factory';
import { UserGameSessionSchema } from './user-game-session.schema';
import { UserGameSession } from '../UserGameSession';

export class UserGameSessionSchemaFactory
  implements EntitySchemaFactory<UserGameSessionSchema, UserGameSession>
{
  create(entity: UserGameSession): UserGameSessionSchema {
    return {
      id: entity.getId(),
      userId: entity.getUserId(),
      gameSessionId: entity.getGameSessionId(),
      attempts: entity.getAttempts(),
      status: entity.getStatus(),
      startedAt: entity.getStartedAt(),
      completedAt: entity.getCompletedAt(),
    };
  }

  createFromSchema(
    entitySchema: UserGameSessionSchema
  ): UserGameSession | null {
    return new UserGameSession(
      entitySchema.id,
      entitySchema.userId,
      entitySchema.gameSessionId,
      entitySchema.attempts,
      entitySchema.status,
      entitySchema.startedAt,
      entitySchema.completedAt
    );
  }
}
