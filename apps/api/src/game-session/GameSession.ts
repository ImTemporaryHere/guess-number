import { AggregateRoot } from '@nestjs/cqrs';
import { GameSessionStatus } from './enums/game-session-status.enum';
import { GuessResult } from './enums/guess-result.enum';

export class GameSession extends AggregateRoot {
  constructor(
    private readonly id: string,
    private readonly targetNumber: number,
    private status: GameSessionStatus,
    private winnerId: string | null,
    private readonly startedAt: Date,
    private completedAt: Date | null,
    private readonly minNumber: number,
    private readonly maxNumber: number
  ) {
    super();
  }

  getId(): string {
    return this.id;
  }

  getTargetNumber(): number {
    return this.targetNumber;
  }

  getStatus(): GameSessionStatus {
    return this.status;
  }

  getWinnerId(): string | null {
    return this.winnerId;
  }

  getStartedAt(): Date {
    return this.startedAt;
  }

  getCompletedAt(): Date | null {
    return this.completedAt;
  }

  getMinNumber(): number {
    return this.minNumber;
  }

  getMaxNumber(): number {
    return this.maxNumber;
  }

  validateGuess(guess: number): GuessResult {
    if (guess === this.targetNumber) {
      return GuessResult.CORRECT;
    } else if (guess < this.targetNumber) {
      return GuessResult.HIGHER;
    } else {
      return GuessResult.LOWER;
    }
  }

  markAsCompleted(winnerId: string): void {
    this.status = GameSessionStatus.COMPLETED;
    this.winnerId = winnerId;
    this.completedAt = new Date();
  }

  isActive(): boolean {
    return this.status === GameSessionStatus.ACTIVE;
  }
}
