import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

jest.setTimeout(30000);

describe('BBC TutorHub API (e2e)', () => {
  let app: INestApplication<App>;
  let studentToken: string;
  let tutorToken: string;
  let tutorId: string;
  let courseId: string;

  const server = () => app.getHttpServer();
  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
  const tokenOf = (body: any): string =>
    body.accessToken ?? body.access_token ?? body.token;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    const student = await request(server())
      .post('/api/auth/login')
      .send({ email: 'ana@example.com', password: 'password123' })
      .expect(200);
    studentToken = tokenOf(student.body);

    const tutor = await request(server())
      .post('/api/auth/login')
      .send({ email: 'tutor@example.com', password: 'password123' })
      .expect(200);
    tutorToken = tokenOf(tutor.body);

    const me = await request(server())
      .get('/api/auth/me')
      .set(auth(tutorToken))
      .expect(200);
    tutorId = me.body.sub;

    const courses = await request(server())
      .get('/api/courses')
      .set(auth(studentToken))
      .expect(200);
    const list = Array.isArray(courses.body) ? courses.body : courses.body.data;
    courseId = list[0].id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects a student on an admin route with 403', async () => {
    await request(server())
      .get('/api/auth/admin-check')
      .set(auth(studentToken))
      .expect(403);
  });

  it('rejects a request without a token with 401', async () => {
    await request(server()).get('/api/auth/admin-check').expect(401);
  });

  it('blocks booking the same tutor twice at the same time (409)', async () => {
    const day = 1 + Math.floor(Math.random() * 28);
    const startsAt = new Date(Date.UTC(2030, 5, day, 10, 0)).toISOString();
    const body = {
      tutorId,
      courseId,
      startsAt,
      meetingUrl: 'https://meet.google.com/abc-defg-hij',
    };

    const first = await request(server())
      .post('/api/bookings')
      .set(auth(studentToken))
      .send(body)
      .expect(201);

    await request(server())
      .post('/api/bookings')
      .set(auth(studentToken))
      .send(body)
      .expect(409);

    // clean up: cancel and delete the test booking
    await request(server())
      .patch(`/api/bookings/${first.body.id}/cancel`)
      .set(auth(studentToken))
      .expect(200);
    await request(server())
      .delete(`/api/bookings/${first.body.id}`)
      .set(auth(studentToken))
      .expect(204);
  });

  it('blocks enrolling twice in the same course (409)', async () => {
    await request(server())
      .post('/api/enrollments')
      .set(auth(studentToken))
      .send({ courseId });

    await request(server())
      .post('/api/enrollments')
      .set(auth(studentToken))
      .send({ courseId })
      .expect(409);
  });
});