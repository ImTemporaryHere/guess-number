import { UserSchema } from '../users/db/user.schema';
import { GameSessionSchema } from '../game-session/db/game-session.schema';
import { UserGameSessionSchema } from '../game-session/db/user-game-session.schema';

export const allEntities = [UserSchema, GameSessionSchema, UserGameSessionSchema];
