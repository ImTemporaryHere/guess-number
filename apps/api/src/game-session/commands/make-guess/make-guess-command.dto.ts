import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsInt, Min, Max, IsNotEmpty } from 'class-validator';

export class MakeGuessCommandDto {
  @ApiProperty({
    description: 'The ID of the user making the guess',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: 'The ID of the game session',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsNotEmpty()
  @IsUUID()
  gameSessionId: string;

  @ApiProperty({
    description: 'The number the user is guessing',
    example: 50,
    minimum: 1,
    maximum: 100,
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @Max(100)
  guess: number;
}
