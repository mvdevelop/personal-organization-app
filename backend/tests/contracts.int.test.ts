import request from 'supertest';
import app from '../src/app';
import { User } from '../src/models/User';
import { Task } from '../src/models/Task';
import jwt from 'jsonwebtoken';
import { env } from '../src/config/env';
import {
  taskContract,
  userContract,
  authResponseContract,
  dashboardContract,
} from '../src/contracts/responseSchemas';

let csrfTokenValue = '';
let csrfCookies: string[] = [];

async function loadCsrfToken(): Promise<void> {
  const response = await request(app).get('/api/csrf-token');
  csrfTokenValue = response.body.csrfToken as string;
  const setCookie = response.headers['set-cookie'];
  csrfCookies = (typeof setCookie === 'string' ? [setCookie] : setCookie || []).map((c) => c.split(';')[0]);
}

function csrfPost(path: string, body?: object) {
  return request(app).post(path).set('Cookie', csrfCookies).set('x-csrf-token', csrfTokenValue).send(body);
}

describe('QA-02 Contract tests — API responses match Zod contracts', () => {
  let authToken: string;
  let userId: string;

  beforeEach(async () => {
    await loadCsrfToken();
    const user = await User.create({
      name: 'Contract User',
      email: 'contract@example.com',
      password: 'password123',
    });
    userId = user.id;
    authToken = jwt.sign({ userId: user.id, email: user.email }, env.jwtSecret, { expiresIn: env.jwtExpiresIn as any });
  });

  it('POST /auth/register matches AuthResponseContract', async () => {
    const res = await csrfPost('/api/auth/register', {
      name: 'New User',
      email: 'new@example.com',
      password: 'password123',
    });
    expect(res.status).toBe(201);
    expect(() => authResponseContract.parse(res.body)).not.toThrow();
  });

  it('GET /auth/me matches UserContract', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(() => userContract.parse(res.body)).not.toThrow();
  });

  it('GET /tasks matches TaskContract[]', async () => {
    await Task.create({ title: 'Contract task', userId });
    const res = await request(app).get('/api/tasks').set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(() => res.body.forEach((t: unknown) => taskContract.parse(t))).not.toThrow();
  });

  it('POST /tasks matches TaskContract', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .set('Cookie', csrfCookies)
      .set('x-csrf-token', csrfTokenValue)
      .send({ title: 'Created task', priority: 'high', dueDate: '2030-01-01' });
    expect(res.status).toBe(201);
    expect(() => taskContract.parse(res.body)).not.toThrow();
  });

  it('GET /dashboard matches DashboardContract', async () => {
    const res = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(() => dashboardContract.parse(res.body)).not.toThrow();
  });
});
