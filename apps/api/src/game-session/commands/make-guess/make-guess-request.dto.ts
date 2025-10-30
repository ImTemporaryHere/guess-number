import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max, IsNotEmpty } from 'class-validator';

export class MakeGuessRequestDto {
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
