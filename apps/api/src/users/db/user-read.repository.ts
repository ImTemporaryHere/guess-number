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

  async findOneById(id: string): Promise<UserDto> {
    return this.customersRepository.findOneBy({ id: id });
  }

  async findById(id: string): Promise<UserDto> {
    return this.customersRepository.findOneBy({ id: id });
  }

  async findAll(): Promise<UserDto[]> {
    return this.customersRepository.find();
  }
}
