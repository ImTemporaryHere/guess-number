import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';

describe('Users Module (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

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
    // Clean up users table before each test
    await dataSource.query('DELETE FROM users');
  });

  describe('POST /api/users', () => {
    it('should create a new user', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: 'Test User',
          email: 'test@example.com',
        })
        .expect(201);
    });

    it('should create user with valid UUID', async () => {
      await request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
        })
        .expect(201);

      const response = await request(app.getHttpServer())
        .get('/api/users')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0].id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });

    it('should return 400 if name is missing', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .send({
          email: 'test@example.com',
        })
        .expect(400);
    });

    it('should return 400 if email is missing', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: 'Test User',
        })
        .expect(400);
    });

    it('should return 400 if email format is invalid', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: 'Test User',
          email: 'invalid-email',
        })
        .expect(400);
    });

    it('should reject extra fields when forbidNonWhitelisted is true', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          extraField: 'should not be allowed',
        })
        .expect(400);
    });
  });

  describe('GET /api/users', () => {
    it('should return empty array when no users exist', () => {
      return request(app.getHttpServer())
        .get('/api/users')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body).toHaveLength(0);
        });
    });

    it('should return all users', async () => {
      // Create two users
      await request(app.getHttpServer())
        .post('/api/users')
        .send({ name: 'User 1', email: 'user1@example.com' });

      await request(app.getHttpServer())
        .post('/api/users')
        .send({ name: 'User 2', email: 'user2@example.com' });

      return request(app.getHttpServer())
        .get('/api/users')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveLength(2);
          expect(res.body[0]).toHaveProperty('id');
          expect(res.body[0]).toHaveProperty('name');
          expect(res.body[0]).toHaveProperty('email');
          expect(res.body[1]).toHaveProperty('id');
          expect(res.body[1]).toHaveProperty('name');
          expect(res.body[1]).toHaveProperty('email');
        });
    });

    it('should return users with correct data', async () => {
      await request(app.getHttpServer())
        .post('/api/users')
        .send({ name: 'Alice', email: 'alice@example.com' });

      return request(app.getHttpServer())
        .get('/api/users')
        .expect(200)
        .expect((res) => {
          expect(res.body[0].name).toBe('Alice');
          expect(res.body[0].email).toBe('alice@example.com');
        });
    });

    it('should return valid JSON', () => {
      return request(app.getHttpServer())
        .get('/api/users')
        .expect(200)
        .expect('Content-Type', /json/);
    });
  });

  describe('GET /api/users/:id', () => {
    it('should return a user by ID', async () => {
      // Create a user first
      await request(app.getHttpServer())
        .post('/api/users')
        .send({ name: 'Bob', email: 'bob@example.com' });

      // Get all users to retrieve the ID
      const usersResponse = await request(app.getHttpServer())
        .get('/api/users')
        .expect(200);

      const userId = usersResponse.body[0].id;

      // Get user by ID
      return request(app.getHttpServer())
        .get(`/api/users/${userId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(userId);
          expect(res.body.name).toBe('Bob');
          expect(res.body.email).toBe('bob@example.com');
        });
    });

    it('should return 404 for non-existent user ID', () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      return request(app.getHttpServer())
        .get(`/api/users/${nonExistentId}`)
        .expect(404)
        .expect((res) => {
          expect(res.body.message).toContain('not found');
          expect(res.body.statusCode).toBe(404);
        });
    });

    it('should return correct user when multiple users exist', async () => {
      // Create multiple users
      await request(app.getHttpServer())
        .post('/api/users')
        .send({ name: 'Charlie', email: 'charlie@example.com' });

      await request(app.getHttpServer())
        .post('/api/users')
        .send({ name: 'David', email: 'david@example.com' });

      // Get all users
      const usersResponse = await request(app.getHttpServer())
        .get('/api/users')
        .expect(200);

      const secondUserId = usersResponse.body[1].id;

      // Get second user by ID
      return request(app.getHttpServer())
        .get(`/api/users/${secondUserId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.name).toBe('David');
          expect(res.body.email).toBe('david@example.com');
        });
    });

    it('should return valid JSON for single user', async () => {
      await request(app.getHttpServer())
        .post('/api/users')
        .send({ name: 'Eve', email: 'eve@example.com' });

      const usersResponse = await request(app.getHttpServer()).get(
        '/api/users'
      );
      const userId = usersResponse.body[0].id;

      return request(app.getHttpServer())
        .get(`/api/users/${userId}`)
        .expect(200)
        .expect('Content-Type', /json/);
    });
  });

  describe('User creation workflow', () => {
    it('should complete full user lifecycle', async () => {
      // 1. Create a user
      await request(app.getHttpServer())
        .post('/api/users')
        .send({ name: 'Frank', email: 'frank@example.com' })
        .expect(201);

      // 2. Verify user appears in list
      const listResponse = await request(app.getHttpServer())
        .get('/api/users')
        .expect(200);

      expect(listResponse.body).toHaveLength(1);
      const userId = listResponse.body[0].id;

      // 3. Fetch user by ID
      const userResponse = await request(app.getHttpServer())
        .get(`/api/users/${userId}`)
        .expect(200);

      expect(userResponse.body.name).toBe('Frank');
      expect(userResponse.body.email).toBe('frank@example.com');
    });
  });
});
