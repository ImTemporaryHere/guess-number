import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserSchema } from './user.schema';
import { Repository } from 'typeorm';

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

  async findAll(): Promise<UserSchema[]> {
    return this.customersRepository.find();
  }
}
