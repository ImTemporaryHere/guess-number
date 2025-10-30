import { ApiProperty } from '@nestjs/swagger';
import { GameSessionStatus } from '../enums/game-session-status.enum';

export class GameSessionDto {
  @ApiProperty({
    description: 'The unique identifier of the game session',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'The status of the game session',
    enum: GameSessionStatus,
    example: GameSessionStatus.ACTIVE,
  })
  status: GameSessionStatus;

  @ApiProperty({
    description: 'The ID of the winner (if game is completed)',
    example: '123e4567-e89b-12d3-a456-426614174001',
    nullable: true,
  })
  winnerId: string | null;

  @ApiProperty({
    description: 'When the game session started',
    example: '2025-10-30T00:00:00Z',
  })
  startedAt: Date;

  @ApiProperty({
    description: 'When the game session was completed',
    example: '2025-10-30T01:00:00Z',
    nullable: true,
  })
  completedAt: Date | null;

  @ApiProperty({
    description: 'Minimum number in the range',
    example: 1,
  })
  minNumber: number;

  @ApiProperty({
    description: 'Maximum number in the range',
    example: 100,
  })
  maxNumber: number;
}
