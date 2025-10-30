import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateGameSessionCommand } from './commands/create-game-session/create-game-session.command';
import { JoinGameSessionCommand } from './commands/join-game-session/join-game-session.command';
import { JoinGameSessionCommandDto } from './commands/join-game-session/join-game-session-command.dto';
import { JoinGameSessionRequestDto } from './commands/join-game-session/join-game-session-request.dto';
import { MakeGuessCommand } from './commands/make-guess/make-guess.command';
import { MakeGuessCommandDto } from './commands/make-guess/make-guess-command.dto';
import { MakeGuessRequestDto } from './commands/make-guess/make-guess-request.dto';
import { MakeGuessResultDto } from './commands/make-guess/make-guess-result.dto';
import { GetGameSessionQuery } from './queries/get-game-session.query';
import { GetActiveGameSessionQuery } from './queries/get-active-game-session.query';
import { GetGameSessionsQuery } from './queries/get-game-sessions.query';
import { GetGameLeaderboardQuery } from './queries/get-game-leaderboard.query';
import { GameSessionDto } from './queries/game-session.dto';
import { UserGameSessionDto } from './queries/user-game-session.dto';

@ApiTags('Game Sessions')
@Controller('game-sessions')
export class GameSessionController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new game session' })
  @ApiResponse({
    status: 201,
    description: 'Game session created successfully',
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          example: '123e4567-e89b-12d3-a456-426614174000',
        },
      },
    },
  })
  async createGameSession(): Promise<{ id: string }> {
    const id = await this.commandBus.execute<CreateGameSessionCommand, string>(
      new CreateGameSessionCommand()
    );
    return { id };
  }

  @Get()
  @ApiOperation({ summary: 'Get all game sessions' })
  @ApiResponse({
    status: 200,
    description: 'List of all game sessions',
    type: [GameSessionDto],
  })
  async getGameSessions(): Promise<GameSessionDto[]> {
    return this.queryBus.execute<GetGameSessionsQuery, GameSessionDto[]>(
      new GetGameSessionsQuery()
    );
  }

  @Get('active')
  @ApiOperation({ summary: 'Get the current active game session' })
  @ApiResponse({
    status: 200,
    description: 'Active game session or null if none active',
    type: GameSessionDto,
  })
  async getActiveGameSession(): Promise<GameSessionDto | null> {
    return this.queryBus.execute<
      GetActiveGameSessionQuery,
      GameSessionDto | null
    >(new GetActiveGameSessionQuery());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a game session by ID' })
  @ApiParam({
    name: 'id',
    description: 'Game Session ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Game session found',
    type: GameSessionDto,
  })
  @ApiResponse({ status: 404, description: 'Game session not found' })
  async getGameSession(@Param('id') id: string): Promise<GameSessionDto> {
    return this.queryBus.execute<GetGameSessionQuery, GameSessionDto>(
      new GetGameSessionQuery(id)
    );
  }

  @Post(':id/join')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Join a game session' })
  @ApiParam({
    name: 'id',
    description: 'Game Session ID',
    type: String,
  })
  @ApiResponse({
    status: 201,
    description: 'Successfully joined game session',
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          example: '123e4567-e89b-12d3-a456-426614174000',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Game session not found' })
  @ApiResponse({ status: 409, description: 'User already joined' })
  async joinGameSession(
    @Param('id') gameSessionId: string,
    @CurrentUser() user: CurrentUserData
  ): Promise<{ id: string }> {
    const fullDto: JoinGameSessionCommandDto = {
      userId: user.userId,
      gameSessionId,
    };

    const id = await this.commandBus.execute<JoinGameSessionCommand, string>(
      new JoinGameSessionCommand(fullDto)
    );
    return { id };
  }

  @Post(':id/guess')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Make a guess in the game session' })
  @ApiParam({
    name: 'id',
    description: 'Game Session ID',
    type: String,
  })
  @ApiBody({ type: MakeGuessRequestDto })
  @ApiResponse({
    status: 201,
    description: 'Guess processed successfully',
    type: MakeGuessResultDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Game session not found' })
  async makeGuess(
    @Param('id') gameSessionId: string,
    @Body() requestDto: MakeGuessRequestDto,
    @CurrentUser() user: CurrentUserData
  ): Promise<MakeGuessResultDto> {
    const fullDto: MakeGuessCommandDto = {
      userId: user.userId,
      guess: requestDto.guess,
      gameSessionId,
    };

    return this.commandBus.execute<MakeGuessCommand, MakeGuessResultDto>(
      new MakeGuessCommand(fullDto)
    );
  }

  @Get(':id/leaderboard')
  @ApiOperation({ summary: 'Get leaderboard for a game session' })
  @ApiParam({
    name: 'id',
    description: 'Game Session ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Leaderboard with all participants',
    type: [UserGameSessionDto],
  })
  async getLeaderboard(@Param('id') id: string): Promise<UserGameSessionDto[]> {
    return this.queryBus.execute<GetGameLeaderboardQuery, UserGameSessionDto[]>(
      new GetGameLeaderboardQuery(id)
    );
  }
}
