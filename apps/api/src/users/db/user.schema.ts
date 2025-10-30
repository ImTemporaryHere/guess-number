import { IdentifiableEntitySchema } from '../../database/identifiable-entity.schema';
import { Column, Entity } from 'typeorm';

@Entity('users')
export class UserSchema extends IdentifiableEntitySchema {
  @Column()
  name: string;

  @Column({ unique: true })
  email: string;
}
