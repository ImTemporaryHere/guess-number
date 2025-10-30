import { IdentifiableEntitySchema } from '../../database/identifiable-entity.schema';
import { Column, Entity } from 'typeorm';
import { GameSessionStatus } from '../enums/game-session-status.enum';

@Entity('game_sessions')
export class GameSessionSchema extends IdentifiableEntitySchema {
  @Column('int')
  targetNumber: number;

  @Column({
    type: 'enum',
    enum: GameSessionStatus,
    default: GameSessionStatus.ACTIVE,
  })
  status: GameSessionStatus;

  @Column({ type: 'uuid', nullable: true })
  winnerId: string | null;

  @Column({ type: 'timestamp' })
  startedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date | null;

  @Column('int', { default: 1 })
  minNumber: number;

  @Column('int', { default: 100 })
  maxNumber: number;
}
