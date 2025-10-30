import { IdentifiableEntitySchema } from '../../database/identifiable-entity.schema';
import { Column } from 'typeorm';

export class UserSchema extends IdentifiableEntitySchema {
  @Column()
  name: string;

  @Column()
  email: string;
}
