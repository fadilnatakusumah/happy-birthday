import request from 'supertest';
import app from '../index';
import { AppDataSource } from '../config/database';

beforeAll(async () => {
  await AppDataSource.initialize();
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('User API', () => {
  it('should create a new user', async () => {
    const res = await request(app).post('/api/user').send({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      birthday: '1990-01-01',
      location: 'America/New_York',
    });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
  });

  it('should not create a new user with missing fields', async () => {
    const res = await request(app).post('/api/user').send({
      firstName: 'John',
      lastName: 'Doe',
    });
    expect(res.statusCode).toEqual(400);
  });
});
