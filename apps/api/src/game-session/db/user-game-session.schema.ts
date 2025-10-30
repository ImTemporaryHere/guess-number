import { IdentifiableEntitySchema } from '../../database/identifiable-entity.schema';
import { Column, Entity } from 'typeorm';
import { UserGameSessionStatus } from '../enums/user-game-session-status.enum';

@Entity('user_game_sessions')
export class UserGameSessionSchema extends IdentifiableEntitySchema {
  @Column('uuid')
  userId: string;

  @Column('uuid')
  gameSessionId: string;

  @Column('int', { default: 0 })
  attempts: number;

  @Column({
    type: 'enum',
    enum: UserGameSessionStatus,
    default: UserGameSessionStatus.IN_PROGRESS,
  })
  status: UserGameSessionStatus;

  @Column({ type: 'timestamp' })
  startedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date | null;
}
