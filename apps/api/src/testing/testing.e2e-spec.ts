import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../app.module';

describe('Testing Module (e2e)', () => {
  let app: INestApplication;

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
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/testing (GET)', () => {
    it('should return test message', () => {
      return request(app.getHttpServer())
        .get('/api/testing')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
          expect(res.body.message).toBe('Hello API 1');
        });
    });

    it('should return valid JSON', () => {
      return request(app.getHttpServer())
        .get('/api/testing')
        .expect(200)
        .expect('Content-Type', /json/);
    });

    it('should have correct response structure', () => {
      return request(app.getHttpServer())
        .get('/api/testing')
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeDefined();
          expect(typeof res.body.message).toBe('string');
        });
    });
  });
});
