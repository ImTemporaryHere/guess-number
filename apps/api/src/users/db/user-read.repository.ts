import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserSchema } from './user.schema';
import { Repository } from 'typeorm';
import { UserDto } from '../queries/user.dto';

@Injectable()
export class UserReadRepository {
  constructor(
    @InjectRepository(UserSchema)
    private readonly customersRepository: Repository<UserSchema>
  ) {}

  async findOneById(id: string): Promise<UserSchema> {
    return this.customersRepository.findOneBy({ id: id });
  }

  async findById(id: string): Promise<UserSchema> {
    return this.customersRepository.findOneBy({ id: id });
  }

  async findByEmail(email: string): Promise<UserDto | null> {
    const user = await this.customersRepository.findOne({
      where: { email },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      isInGame: false, // This is a placeholder, should be calculated based on active game sessions
    };
  }

  async findAll(): Promise<UserSchema[]> {
    return this.customersRepository.find();
  }
}
