import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TestingService } from './testing.service';
import { TestingResponseDto } from './dto/testing-response.dto';

@ApiTags('testing')
@Controller('testing')
export class TestingController {
  constructor(private readonly testingService: TestingService) {}

  @Get()
  @ApiOperation({ summary: 'Test backend connection - LOCAL HOT RELOAD WORKS!' })
  @ApiOkResponse({
    description: 'Returns a test message',
    type: TestingResponseDto,
  })
  getData(): TestingResponseDto {
    return this.testingService.getData();
  }
}
