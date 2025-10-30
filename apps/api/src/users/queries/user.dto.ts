import { ApiProperty } from '@nestjs/swagger';
import { UserSchema } from '../db/user.schema';

export class UserDto implements UserSchema {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    description: 'Unique user identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Whether the user is currently in an active game session',
    example: false,
  })
  isInGame: boolean;
}
