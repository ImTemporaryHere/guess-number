import { IdentifiableEntitySchema } from './identifiable-entity.schema';
import { AggregateRoot } from '@nestjs/cqrs';

export interface EntitySchemaFactory<
  TSchema extends IdentifiableEntitySchema,
  TEntity extends AggregateRoot
> {
  create(entity: TEntity): Omit<TSchema, 'id'>;
  createFromSchema(entitySchema: TSchema): TEntity | null;
}
