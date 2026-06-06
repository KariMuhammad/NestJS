import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

interface ApiInfoResponse {
  port: number;
}

interface UserResponse {
  courses: CourseResponse[];
}

interface CourseResponse {
  id: number;
  name: string;
  grade: number;
  students: number[];
}

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  it('supports user and course CRUD', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect(({ body }) => {
        const response = body as ApiInfoResponse;

        expect(response.port).toBe(4000);
      });

    const userResponse = await request(app.getHttpServer())
      .post('/users')
      .send({
        firstName: 'Ada',
        lastName: 'Lovelace',
        age: 36,
        password: 'secret',
        email: 'ada@example.com',
        courses: [],
      })
      .expect(201);

    expect(userResponse.body).toEqual({
      id: 1,
      firstName: 'Ada',
      lastName: 'Lovelace',
      age: 36,
      password: 'secret',
      email: 'ada@example.com',
      courses: [],
    });

    await request(app.getHttpServer())
      .post('/users')
      .send({
        firstName: 'Another',
        lastName: 'Ada',
        age: 20,
        password: 'secret',
        email: 'ADA@example.com',
      })
      .expect(409);

    await request(app.getHttpServer())
      .post('/users')
      .send({
        firstName: '',
        lastName: 'Invalid',
        age: -1,
        password: '',
        email: 'invalid-email',
      })
      .expect(400);

    const courseResponse = await request(app.getHttpServer())
      .post('/courses')
      .send({
        name: 'NestJS',
        grade: 95,
        students: [1],
      })
      .expect(201);

    expect(courseResponse.body).toEqual({
      id: 1,
      name: 'NestJS',
      grade: 95,
      students: [1],
    });

    await request(app.getHttpServer())
      .patch('/courses/1')
      .send({ students: [] })
      .expect(200);

    await request(app.getHttpServer())
      .patch('/users/1')
      .send({ courses: [1] })
      .expect(200);

    await request(app.getHttpServer())
      .get('/users/1')
      .expect(200)
      .expect(({ body }) => {
        const response = body as UserResponse;
        expect(response.courses).toEqual([
          {
            id: 1,
            name: 'NestJS',
            grade: 95,
            students: [],
          },
        ]);
      });

    await request(app.getHttpServer())
      .get('/courses')
      .expect(200)
      .expect(({ body }) => {
        const response = body as CourseResponse[];
        expect(response).toHaveLength(1);
        expect(response[0].students).toEqual([]);
      });

    await request(app.getHttpServer()).delete('/users/1').expect(200);

    await request(app.getHttpServer()).delete('/courses/1').expect(200);
  });

  afterAll(async () => {
    await app.close();
  });
});
