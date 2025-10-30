import { EntitySchemaFactory } from '../../database/entity-schema.factory';
import { UserSchema } from './user.schema';
import { User } from '../User';

export class UserSchemaFactory
  implements EntitySchemaFactory<UserSchema, User>
{
  create(entity: User) {
    return {
      id: entity.getId(),
      email: entity.getEmail(),
      name: entity.getName(),
    };
  }

  createFromSchema(entitySchema: UserSchema): User | null {
    return new User(entitySchema.id, entitySchema.name, entitySchema.email);
  }
}
