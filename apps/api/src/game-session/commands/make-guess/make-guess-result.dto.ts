import { ApiProperty } from '@nestjs/swagger';
import { GuessResult } from '../../enums/guess-result.enum';

export class MakeGuessResultDto {
  @ApiProperty({
    description: 'The result of the guess',
    enum: GuessResult,
    example: GuessResult.HIGHER,
  })
  result: GuessResult;

  @ApiProperty({
    description: 'Total number of attempts made by the user',
    example: 5,
  })
  attempts: number;

  @ApiProperty({
    description: 'Whether the game session is completed',
    example: false,
  })
  gameCompleted: boolean;
}
