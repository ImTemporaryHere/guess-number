import { Entity, PrimaryColumn } from 'typeorm';

@Entity()
export abstract class IdentifiableEntitySchema {
  @PrimaryColumn('uuid')
  readonly id: string;
}
