import { ApiProperty } from '@nestjs/swagger';

export class TestingResponseDto {
  @ApiProperty({
    description: 'Test message from the API',
    example: 'Hello API 1',
  })
  message: string;
}
