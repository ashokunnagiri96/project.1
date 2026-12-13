import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import request from 'supertest';

// In-memory store backing the mocked Task model
let mockTasks = [];
let mockReadyState = 1;

const matchesFilter = (task, filter = {}) => {
  if (filter.$or) {
    const matchesSearch = filter.$or.some((clause) => {
      const [field, regex] = Object.entries(clause)[0];
      return regex.test(task[field] || '');
    });
    if (!matchesSearch) return false;
  }

  if (filter.status) {
    if (typeof filter.status === 'string' && task.status !== filter.status) {
      return false;
    }
    if (filter.status.$ne && task.status === filter.status.$ne) {
      return false;
    }
    if (filter.status.$in && !filter.status.$in.includes(task.status)) {
      return false;
    }
  }

  if (filter.priority && task.priority !== filter.priority) {
    return false;
  }

  if (filter.dueDate?.$lt) {
    if (!task.dueDate || task.dueDate >= filter.dueDate.$lt) {
      return false;
    }
  }

  return true;
};

const MockTask = {
  find: jest.fn((filter = {}) => {
    const results = mockTasks.filter((task) => matchesFilter(task, filter));
    return {
      sort: jest.fn(async () =>
        [...results].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      ),
      then: (resolve, reject) => Promise.resolve(results).then(resolve, reject),
    };
  }),
  findById: jest.fn(async (id) => mockTasks.find((task) => task._id === id) || null),
  create: jest.fn(async (data) => {
    const now = new Date();
    const doc = {
      _id: new mongoose.Types.ObjectId().toString(),
      title: data.title,
      description: data.description ?? '',
      priority: data.priority ?? 'Medium',
      status: data.status ?? 'Pending',
      dueDate: data.dueDate ?? null,
      createdAt: now,
      updatedAt: now,
    };
    mockTasks.push(doc);
    return doc;
  }),
  findByIdAndUpdate: jest.fn(async (id, updates) => {
    const index = mockTasks.findIndex((task) => task._id === id);
    if (index === -1) return null;
    mockTasks[index] = {
      ...mockTasks[index],
      ...updates,
      updatedAt: new Date(),
    };
    return mockTasks[index];
  }),
  findByIdAndDelete: jest.fn(async (id) => {
    const index = mockTasks.findIndex((task) => task._id === id);
    if (index === -1) return null;
    const [deleted] = mockTasks.splice(index, 1);
    return deleted;
  }),
};

jest.unstable_mockModule('../models/Task.js', () => ({
  TASK_PRIORITIES: ['High', 'Medium', 'Low'],
  TASK_STATUSES: ['Pending', 'In Progress', 'Completed'],
  default: MockTask,
}));

const { default: app } = await import('../app.js');

Object.defineProperty(mongoose.connection, 'readyState', {
  configurable: true,
  get: () => mockReadyState,
});

describe('TaskFlow Backend API QA Suite', () => {
  const sampleValidId = new mongoose.Types.ObjectId().toString();

  beforeEach(() => {
    mockReadyState = 1;
    mockTasks = [
      {
        _id: new mongoose.Types.ObjectId().toString(),
        title: 'Write unit tests',
        description: 'Cover all API endpoints',
        priority: 'High',
        status: 'Pending',
        dueDate: new Date('2025-01-01T00:00:00.000Z'), // overdue
        createdAt: new Date('2026-12-10T10:00:00.000Z'),
      },
      {
        _id: new mongoose.Types.ObjectId().toString(),
        title: 'Design CSS theme',
        description: 'Purple and blue SaaS palette',
        priority: 'Low',
        status: 'Completed',
        dueDate: new Date('2026-12-30T00:00:00.000Z'),
        createdAt: new Date('2026-12-11T10:00:00.000Z'),
      },
    ];
    jest.clearAllMocks();
  });

  test('redirects the backend root to the frontend in development', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('http://127.0.0.1:5173/');
  });

  test('1. POST /api/tasks creates a new task (201)', async () => {
    const res = await request(app).post('/api/tasks').send({
      title: '  Deploy TaskFlow  ',
      description: 'Verify production env',
      priority: 'High',
      status: 'In Progress',
      dueDate: '2026-12-25',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Deploy TaskFlow');
    expect(res.body.data.priority).toBe('High');
    expect(res.body.data.status).toBe('In Progress');
  });

  test('2. GET /api/tasks returns all tasks and dashboard stats (200)', async () => {
    const res = await request(app).get('/api/tasks');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(2);
    expect(res.body.stats).toEqual({
      total: 2,
      pending: 1,
      inProgress: 0,
      completed: 1,
      overdue: 1,
    });
  });

  test('3. GET /api/tasks/:id returns single task or 404 when missing', async () => {
    const existingId = mockTasks[0]._id;
    const foundRes = await request(app).get(`/api/tasks/${existingId}`);
    expect(foundRes.status).toBe(200);
    expect(foundRes.body.data._id).toBe(existingId);

    const missingRes = await request(app).get(`/api/tasks/${sampleValidId}`);
    expect(missingRes.status).toBe(404);
    expect(missingRes.body.success).toBe(false);
  });

  test('4 & 5. PUT /api/tasks/:id updates a task and marks it completed (200)', async () => {
    const targetId = mockTasks[0]._id;
    const res = await request(app).put(`/api/tasks/${targetId}`).send({
      title: 'Write integration tests',
      status: 'Completed',
      priority: 'Medium',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Write integration tests');
    expect(res.body.data.status).toBe('Completed');
    expect(res.body.data.priority).toBe('Medium');
  });

  test('6. DELETE /api/tasks/:id deletes a task (200) and returns 404 if missing', async () => {
    const targetId = mockTasks[0]._id;
    const res = await request(app).delete(`/api/tasks/${targetId}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const missingRes = await request(app).delete(`/api/tasks/${targetId}`);
    expect(missingRes.status).toBe(404);
  });

  test('7, 8 & 9. GET /api/tasks supports priority, status, and search filters', async () => {
    const priorityRes = await request(app).get('/api/tasks?priority=High');
    expect(priorityRes.status).toBe(200);
    expect(priorityRes.body.data).toHaveLength(1);
    expect(priorityRes.body.data[0].priority).toBe('High');

    const statusRes = await request(app).get('/api/tasks?status=Completed');
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data).toHaveLength(1);
    expect(statusRes.body.data[0].status).toBe('Completed');

    const searchRes = await request(app).get('/api/tasks?search=CSS');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data).toHaveLength(1);
    expect(searchRes.body.data[0].title).toContain('CSS');

    const specialCharSearch = await request(app).get('/api/tasks?search=([test])');
    expect(specialCharSearch.status).toBe(200);
  });

  test('10. Rejects empty task title with 400', async () => {
    const res = await request(app).post('/api/tasks').send({ title: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors[0]).toMatch(/title/i);
  });

  test('11. Rejects invalid task data with 400', async () => {
    const invalidFields = await request(app).post('/api/tasks').send({
      title: 'Valid title',
      priority: 'Urgent',
      status: 'Archived',
      dueDate: '2026-02-30',
    });
    expect(invalidFields.status).toBe(400);
    expect(invalidFields.body.errors).toHaveLength(3);

    const emptyUpdate = await request(app).put(`/api/tasks/${mockTasks[0]._id}`).send({});
    expect(emptyUpdate.status).toBe(400);

    const malformedJson = await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title":');
    expect(malformedJson.status).toBe(400);
    expect(malformedJson.body.message).toBe('Invalid JSON payload');
  });

  test('12. Rejects invalid MongoDB IDs with 400', async () => {
    const shortIdRes = await request(app).get('/api/tasks/12345');
    expect(shortIdRes.status).toBe(400);
    expect(shortIdRes.body.message).toBe('Invalid task ID format');

    const twelveCharRes = await request(app).get('/api/tasks/abcdefghijkl');
    expect(twelveCharRes.status).toBe(400);
    expect(twelveCharRes.body.message).toBe('Invalid task ID format');
  });

  test('13. Returns 503 when database is unavailable', async () => {
    mockReadyState = 0;

    const tasksRes = await request(app).get('/api/tasks');
    expect(tasksRes.status).toBe(503);
    expect(tasksRes.body.success).toBe(false);

    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(503);
    expect(healthRes.body.database).toBe('disconnected');
  });

  test('14. Unknown routes return 404', async () => {
    const res = await request(app).get('/api/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
