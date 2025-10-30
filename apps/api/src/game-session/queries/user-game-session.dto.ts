import { ApiProperty } from '@nestjs/swagger';
import { UserGameSessionStatus } from '../enums/user-game-session-status.enum';

export class UserGameSessionDto {
  @ApiProperty({
    description: 'The unique identifier of the user game session',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'The user ID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  userId: string;

  @ApiProperty({
    description: 'The game session ID',
    example: '123e4567-e89b-12d3-a456-426614174002',
  })
  gameSessionId: string;

  @ApiProperty({
    description: 'Number of attempts made',
    example: 7,
  })
  attempts: number;

  @ApiProperty({
    description: 'The status of the user game session',
    enum: UserGameSessionStatus,
    example: UserGameSessionStatus.IN_PROGRESS,
  })
  status: UserGameSessionStatus;

  @ApiProperty({
    description: 'When the user joined the game',
    example: '2025-10-30T00:00:00Z',
  })
  startedAt: Date;

  @ApiProperty({
    description: 'When the user completed the game',
    example: '2025-10-30T01:00:00Z',
    nullable: true,
  })
  completedAt: Date | null;
}
