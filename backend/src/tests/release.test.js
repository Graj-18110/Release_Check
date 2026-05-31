const request = require('supertest');
const app = require('../app');
const db = require('../config/db');


jest.mock('../config/db', () => ({
  query: jest.fn()
}));

describe('Release API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/releases', () => {
    it('should return a list of releases with dynamically computed statuses', async () => {

      const mockRows = [
        {
          id: 1,
          name: 'v1.0.0 Release',
          date: '2026-06-01T00:00:00.000Z',
          additional_info: 'First stable build',
          completed_steps: JSON.stringify(['code_freeze', 'unit_tests']),
          created_at: '2026-05-31T00:00:00.000Z'
        },
        {
          id: 2,
          name: 'v1.1.0 Release',
          date: '2026-06-15T00:00:00.000Z',
          additional_info: 'Feature pack',
          completed_steps: JSON.stringify([]),
          created_at: '2026-05-31T05:00:00.000Z'
        }
      ];

      db.query.mockResolvedValue([mockRows]);

      const res = await request(app).get('/api/releases');

      expect(res.statusCode).toEqual(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(2);


      expect(res.body[0].status).toBe('ongoing');
      expect(res.body[1].status).toBe('planned');
      expect(db.query).toHaveBeenCalledWith('SELECT * FROM releases ORDER BY date DESC');
    });
  });

  describe('POST /api/releases', () => {
    it('should successfully create a new planned release', async () => {
      const newReleaseData = {
        name: 'v2.0.0-beta',
        date: '2026-07-01T12:00:00.000Z',
        additional_info: 'Beta testing'
      };

      db.query.mockResolvedValue([{ insertId: 42 }]);

      const res = await request(app)
        .post('/api/releases')
        .send(newReleaseData);

      expect(res.statusCode).toEqual(201);
      expect(res.body.id).toBe(42);
      expect(res.body.name).toBe('v2.0.0-beta');
      expect(res.body.status).toBe('planned');
      expect(res.body.completed_steps).toEqual([]);
      expect(db.query).toHaveBeenCalled();
    });

    it('should return a 400 error when name is missing', async () => {
      const res = await request(app)
        .post('/api/releases')
        .send({ date: '2026-07-01' });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toContain('Name is mandatory');
    });

    it('should return a 400 error when date is invalid', async () => {
      const res = await request(app)
        .post('/api/releases')
        .send({ name: 'Valid Name', date: 'not-a-date' });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toContain('Invalid date');
    });
  });

  describe('PUT /api/releases/:id', () => {
    it('should dynamically update status to ongoing if some steps are checked', async () => {

      db.query
        .mockResolvedValueOnce([[{ id: 5, name: 'Release 5', date: '2026-06-01', completed_steps: '[]', additional_info: null }]])
        .mockResolvedValueOnce([{}]);

      const res = await request(app)
        .put('/api/releases/5')
        .send({ completed_steps: ['code_freeze', 'unit_tests'] });

      expect(res.statusCode).toBe(200);
      expect(res.body.completed_steps).toEqual(['code_freeze', 'unit_tests']);
      expect(res.body.status).toBe('ongoing');
    });

    it('should dynamically update status to done if all 8 steps are checked', async () => {
      const allSteps = [
        'code_freeze', 'unit_tests', 'db_migration', 'smoke_tests',
        'security_scan', 'release_notes', 'prod_deploy', 'post_verification'
      ];

      db.query
        .mockResolvedValueOnce([[{ id: 5, name: 'Release 5', date: '2026-06-01', completed_steps: '[]', additional_info: null }]])
        .mockResolvedValueOnce([{}]);

      const res = await request(app)
        .put('/api/releases/5')
        .send({ completed_steps: allSteps });

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('done');
    });
  });
});
