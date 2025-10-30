import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';

describe('GameSession Module (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let testUserId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      })
    );

    await app.init();
    dataSource = moduleFixture.get<DataSource>(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clean up tables before each test - order matters for foreign keys
    await dataSource.query('TRUNCATE TABLE user_game_sessions CASCADE');
    await dataSource.query('TRUNCATE TABLE game_sessions CASCADE');
    await dataSource.query('TRUNCATE TABLE users CASCADE');

    // Create a test user for game session tests
    await request(app.getHttpServer())
      .post('/api/users')
      .send({ name: 'Test Player', email: 'player@test.com' })
      .expect(201);

    const usersResponse = await request(app.getHttpServer())
      .get('/api/users')
      .expect(200);

    expect(usersResponse.body).toHaveLength(1);
    testUserId = usersResponse.body[0].id;
  });

  describe('POST /api/game-sessions', () => {
    it('should create a new game session', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });

    it('should create game session with ACTIVE status', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);

      const gameSessionId = createResponse.body.id;

      const response = await request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}`)
        .expect(200);

      expect(response.body.status).toBe('ACTIVE');
      expect(response.body.winnerId).toBeNull();
      expect(response.body.completedAt).toBeNull();
    });

    it('should generate random target number within bounds', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/api/game-sessions/${createResponse.body.id}`)
        .expect(200);

      expect(response.body.targetNumber).toBeGreaterThanOrEqual(1);
      expect(response.body.targetNumber).toBeLessThanOrEqual(100);
      expect(response.body.minNumber).toBe(1);
      expect(response.body.maxNumber).toBe(100);
    });
  });

  describe('GET /api/game-sessions', () => {
    it('should return empty array when no game sessions exist', () => {
      return request(app.getHttpServer())
        .get('/api/game-sessions')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body).toHaveLength(0);
        });
    });

    it('should return all game sessions', async () => {
      await request(app.getHttpServer()).post('/api/game-sessions');
      await request(app.getHttpServer()).post('/api/game-sessions');

      return request(app.getHttpServer())
        .get('/api/game-sessions')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveLength(2);
          expect(res.body[0]).toHaveProperty('id');
          expect(res.body[0]).toHaveProperty('targetNumber');
          expect(res.body[0]).toHaveProperty('status');
          expect(res.body[1]).toHaveProperty('id');
          expect(res.body[1]).toHaveProperty('targetNumber');
          expect(res.body[1]).toHaveProperty('status');
        });
    });
  });

  describe('GET /api/game-sessions/active', () => {
    it('should return null when no active game session exists', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/game-sessions/active')
        .expect(200);

      expect(response.text).toBe('');
    });

    it('should return the most recent active game session', async () => {
      const response1 = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);

      const response = await request(app.getHttpServer())
        .get('/api/game-sessions/active')
        .expect(200);

      expect(response.body.id).toBe(response1.body.id);
      expect(response.body.status).toBe('ACTIVE');
    });

    it('should not return completed game sessions', async () => {
      // Create a game session
      const createResponse = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);

      const gameSessionId = createResponse.body.id;

      // Get the target number
      const gameResponse = await request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}`)
        .expect(200);

      const targetNumber = gameResponse.body.targetNumber;

      // Join and win the game
      await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/join`)
        .send({ userId: testUserId });

      await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess: targetNumber });

      // Active endpoint should return null
      const response = await request(app.getHttpServer())
        .get('/api/game-sessions/active')
        .expect(200);

      expect(response.text).toBe('');
    });
  });

  describe('GET /api/game-sessions/:id', () => {
    it('should return a game session by ID', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);

      const gameSessionId = createResponse.body.id;

      return request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(gameSessionId);
          expect(res.body).toHaveProperty('targetNumber');
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('startedAt');
        });
    });

    it('should return 404 for non-existent game session', () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      return request(app.getHttpServer())
        .get(`/api/game-sessions/${nonExistentId}`)
        .expect(404)
        .expect((res) => {
          expect(res.body.message).toContain('not found');
          expect(res.body.statusCode).toBe(404);
        });
    });
  });

  describe('POST /api/game-sessions/:id/join', () => {
    let gameSessionId: string;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);
      gameSessionId = createResponse.body.id;
    });

    it('should join a game session', async () => {
      const response = await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/join`)
        .send({ userId: testUserId })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });

    it('should return 400 if userId is missing', () => {
      return request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/join`)
        .send({})
        .expect(400);
    });

    it('should return 409 if user already joined', async () => {
      await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/join`)
        .send({ userId: testUserId })
        .expect(201);

      return request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/join`)
        .send({ userId: testUserId })
        .expect(409)
        .expect((res) => {
          expect(res.body.message).toContain('already joined');
        });
    });

    it('should return 404 for non-existent game session', () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      return request(app.getHttpServer())
        .post(`/api/game-sessions/${nonExistentId}/join`)
        .send({ userId: testUserId })
        .expect(404);
    });
  });

  describe('POST /api/game-sessions/:id/guess', () => {
    let gameSessionId: string;
    let targetNumber: number;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);
      gameSessionId = createResponse.body.id;

      const gameResponse = await request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}`)
        .expect(200);
      targetNumber = gameResponse.body.targetNumber;

      await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/join`)
        .send({ userId: testUserId })
        .expect(201);
    });

    it('should return HIGHER when guess is too low', async () => {
      const guess = Math.max(1, targetNumber - 10);

      const response = await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess })
        .expect(201);

      expect(response.body.result).toBe('HIGHER');
      expect(response.body.attempts).toBe(1);
      expect(response.body.gameCompleted).toBe(false);
    });

    it('should return LOWER when guess is too high', async () => {
      const guess = Math.min(100, targetNumber + 10);

      const response = await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess })
        .expect(201);

      expect(response.body.result).toBe('LOWER');
      expect(response.body.attempts).toBe(1);
      expect(response.body.gameCompleted).toBe(false);
    });

    it('should return CORRECT when guess matches target', async () => {
      const response = await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess: targetNumber })
        .expect(201);

      expect(response.body.result).toBe('CORRECT');
      expect(response.body.attempts).toBe(1);
      expect(response.body.gameCompleted).toBe(true);
    });

    it('should increment attempts counter', async () => {
      const guess1 = Math.max(1, targetNumber - 5);
      const guess2 = Math.min(100, targetNumber + 5);

      const response1 = await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess: guess1 })
        .expect(201);

      expect(response1.body.attempts).toBe(1);

      const response2 = await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess: guess2 })
        .expect(201);

      expect(response2.body.attempts).toBe(2);
    });

    it('should mark game as completed when correct guess is made', async () => {
      await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess: targetNumber })
        .expect(201);

      const gameResponse = await request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}`)
        .expect(200);

      expect(gameResponse.body.status).toBe('COMPLETED');
      expect(gameResponse.body.winnerId).toBe(testUserId);
      expect(gameResponse.body.completedAt).not.toBeNull();
    });

    it('should return 400 if guess is missing', () => {
      return request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId })
        .expect(400);
    });

    it('should return 400 if userId is missing', () => {
      return request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ guess: targetNumber })
        .expect(400);
    });
  });

  describe('GET /api/game-sessions/:id/leaderboard', () => {
    let gameSessionId: string;
    let targetNumber: number;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);
      gameSessionId = createResponse.body.id;

      const gameResponse = await request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}`)
        .expect(200);
      targetNumber = gameResponse.body.targetNumber;
    });

    it('should return empty array when no participants', () => {
      return request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}/leaderboard`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body).toHaveLength(0);
        });
    });

    it('should return participant statistics', async () => {
      await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/join`)
        .send({ userId: testUserId })
        .expect(201);

      await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess: targetNumber })
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}/leaderboard`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].userId).toBe(testUserId);
      expect(response.body[0].attempts).toBe(1);
      expect(response.body[0].status).toBe('WON');
      expect(response.body[0].completedAt).not.toBeNull();
    });
  });

  describe('Complete game workflow', () => {
    it('should complete full game lifecycle', async () => {
      // 1. Create game session
      const createResponse = await request(app.getHttpServer())
        .post('/api/game-sessions')
        .expect(201);

      const gameSessionId = createResponse.body.id;

      // 2. Verify it appears as active
      const activeResponse = await request(app.getHttpServer())
        .get('/api/game-sessions/active')
        .expect(200);

      expect(activeResponse.body.id).toBe(gameSessionId);

      // 3. Get game details and target number
      const gameResponse = await request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}`)
        .expect(200);

      const targetNumber = gameResponse.body.targetNumber;
      expect(gameResponse.body.status).toBe('ACTIVE');

      // 4. Join the game
      await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/join`)
        .send({ userId: testUserId })
        .expect(201);

      // 5. Make incorrect guess
      const guess1 = targetNumber > 50 ? Math.max(1, targetNumber - 20) : Math.min(100, targetNumber + 20);
      const guessResponse1 = await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess: guess1 })
        .expect(201);

      expect(guessResponse1.body.gameCompleted).toBe(false);
      expect(guessResponse1.body.attempts).toBe(1);

      // 6. Make correct guess
      const guessResponse2 = await request(app.getHttpServer())
        .post(`/api/game-sessions/${gameSessionId}/guess`)
        .send({ userId: testUserId, guess: targetNumber })
        .expect(201);

      expect(guessResponse2.body.result).toBe('CORRECT');
      expect(guessResponse2.body.gameCompleted).toBe(true);
      expect(guessResponse2.body.attempts).toBe(2);

      // 7. Verify game is completed
      const completedGameResponse = await request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}`)
        .expect(200);

      expect(completedGameResponse.body.status).toBe('COMPLETED');
      expect(completedGameResponse.body.winnerId).toBe(testUserId);

      // 8. Check leaderboard
      const leaderboardResponse = await request(app.getHttpServer())
        .get(`/api/game-sessions/${gameSessionId}/leaderboard`)
        .expect(200);

      expect(leaderboardResponse.body).toHaveLength(1);
      expect(leaderboardResponse.body[0].status).toBe('WON');
      expect(leaderboardResponse.body[0].attempts).toBe(2);

      // 9. Verify no active game exists
      const noActiveResponse = await request(app.getHttpServer())
        .get('/api/game-sessions/active')
        .expect(200);

      expect(noActiveResponse.text).toBe('');
    });
  });
});
