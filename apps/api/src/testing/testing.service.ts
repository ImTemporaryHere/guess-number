import { Injectable } from '@nestjs/common';
import { TestingResponseDto } from './dto/testing-response.dto';

@Injectable()
export class TestingService {
  getData(): TestingResponseDto {
    return { message: 'Hello API 1' };
  }
}
