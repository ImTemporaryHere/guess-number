import { AggregateRoot } from '@nestjs/cqrs';
import { UserGameSessionStatus } from './enums/user-game-session-status.enum';

export class UserGameSession extends AggregateRoot {
  constructor(
    private readonly id: string,
    private readonly userId: string,
    private readonly gameSessionId: string,
    private attempts: number,
    private status: UserGameSessionStatus,
    private readonly startedAt: Date,
    private completedAt: Date | null
  ) {
    super();
  }

  getId(): string {
    return this.id;
  }

  getUserId(): string {
    return this.userId;
  }

  getGameSessionId(): string {
    return this.gameSessionId;
  }

  getAttempts(): number {
    return this.attempts;
  }

  getStatus(): UserGameSessionStatus {
    return this.status;
  }

  getStartedAt(): Date {
    return this.startedAt;
  }

  getCompletedAt(): Date | null {
    return this.completedAt;
  }

  incrementAttempts(): void {
    this.attempts++;
  }

  markAsWon(): void {
    this.status = UserGameSessionStatus.WON;
    this.completedAt = new Date();
  }

  markAsAbandoned(): void {
    this.status = UserGameSessionStatus.ABANDONED;
    this.completedAt = new Date();
  }

  isInProgress(): boolean {
    return this.status === UserGameSessionStatus.IN_PROGRESS;
  }
}
