jest.mock('../../src/models/userModel', () => require('../mocks/userModel'));

const { createMockQuery } = require('../mocks/queryHelper');
const request = require('supertest');
const app = require('../../src/app');
const jwt = require('jsonwebtoken');
const User = require('../../src/models/userModel');

const userData = {
  name: 'Usuario Test',
  email: 'test@example.com',
  password: 'Password123'
};

const ADMIN_ID = '507f1f77bcf86cd799439099';
const TARGET_ID = '507f1f77bcf86cd799439011';

let adminToken;
let clientToken;

beforeEach(() => {
  jest.clearAllMocks();
  adminToken = jwt.sign(
    { id: ADMIN_ID, email: 'admin@test.com', role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
  clientToken = jwt.sign(
    { id: TARGET_ID, email: 'client@test.com', role: 'client' },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
});

describe('Integration - userRoutes (solo admin)', () => {
  describe('protección de rutas', () => {
    test('debe devolver 401 sin token', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).toBe(401);
    });

    test('debe devolver 403 con rol cliente', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${clientToken}`);
      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/users', () => {
    test('debe crear un usuario (201)', async () => {
      User.create.mockResolvedValue({
        _id: TARGET_ID,
        name: 'Nuevo Usuario',
        email: 'nuevo@example.com',
        password: undefined
      });

      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Nuevo Usuario', email: 'nuevo@example.com', password: 'NuevaPass123' });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('_id');
    });

    test('debe devolver 400 si faltan campos obligatorios', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'X' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/users', () => {
    test('debe listar usuarios (200)', async () => {
      User.find.mockReturnValue(createMockQuery([]));
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/users/:id', () => {
    test('debe devolver usuario por ID válido (200)', async () => {
      User.findById.mockReturnValue(
        createMockQuery({
          _id: TARGET_ID,
          email: 'buscarme@example.com',
          password: undefined
        })
      );
      const res = await request(app)
        .get(`/api/users/${TARGET_ID}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe('buscarme@example.com');
    });
  });

  describe('GET /api/users/email/:email', () => {
    test('debe devolver usuario por email existente (200)', async () => {
      User.findOne.mockReturnValue(
        createMockQuery({
          _id: TARGET_ID,
          email: 'emailtest@example.com',
          password: undefined
        })
      );
      const res = await request(app)
        .get('/api/users/email/emailtest@example.com')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe('emailtest@example.com');
    });
  });

  describe('PUT /api/users/:id', () => {
    test('debe actualizar un usuario (200)', async () => {
      User.findByIdAndUpdate.mockReturnValue(
        createMockQuery({
          _id: TARGET_ID,
          name: 'Actualizado',
          email: 'antiguo@example.com',
          password: undefined
        })
      );
      const res = await request(app)
        .put(`/api/users/${TARGET_ID}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Actualizado' });
      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Actualizado');
    });
  });

  describe('DELETE /api/users/:id', () => {
    test('debe eliminar un usuario (200)', async () => {
      User.findByIdAndDelete.mockResolvedValue({ _id: TARGET_ID });
      const res = await request(app)
        .delete(`/api/users/${TARGET_ID}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('debe bloquear la auto-eliminación del admin (400)', async () => {
      const res = await request(app)
        .delete(`/api/users/${ADMIN_ID}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });
  });
});
