import { AggregateRoot } from '@nestjs/cqrs';
import { EntitySchemaFactory } from './entity-schema.factory';
import { IdentifiableEntitySchema } from './identifiable-entity.schema';
import { Repository } from 'typeorm';

export abstract class EntityRepository<
  TSchema extends IdentifiableEntitySchema,
  TEntity extends AggregateRoot
> {
  constructor(
    protected readonly entityRepo: Repository<TSchema>,
    protected readonly entitySchemaFactory: EntitySchemaFactory<
      TSchema,
      TEntity
    >
  ) {}

  /**
   * Persist a new entity to db
   * @param entity - The entity to create
   */
  async create(entity: TEntity): Promise<void> {
    await this.entityRepo.save(
      this.entitySchemaFactory.create(entity) as TSchema
    );
  }

  /**
   * Update an existing entity in db
   * @param entity - The entity to update
   */
  async update(entity: TEntity): Promise<void> {
    await this.entityRepo.save(
      this.entitySchemaFactory.create(entity) as TSchema
    );
  }

  async findById(id: string): Promise<TEntity | null> {
    const entityDocument = await this.entityRepo.findOneBy({ id: id as any });

    return this.entitySchemaFactory.createFromSchema(entityDocument);
  }
}
