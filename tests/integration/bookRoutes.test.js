jest.mock('../../src/models/bookModel', () => require('../mocks/bookModel'));
jest.mock('../../src/models/transactionModel', () => require('../mocks/transactionModel'));

const { createMockQuery } = require('../mocks/queryHelper');
const request = require('supertest');
const app = require('../../src/app');
const jwt = require('jsonwebtoken');
const Book = require('../../src/models/bookModel');

const bookData = {
  title: 'Código Limpio',
  author: 'Robert C. Martin',
  isbn: '978-0132350884',
  publishedYear: 2008,
  stock: 3,
  category: 'Programación'
};

let adminToken;
let clientToken;

beforeEach(() => {
  jest.clearAllMocks();
  adminToken = jwt.sign(
    { id: '507f1f77bcf86cd799439099', email: 'admin@test.com', role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
  clientToken = jwt.sign(
    { id: '507f1f77bcf86cd799439011', email: 'client@test.com', role: 'client' },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
});

describe('Integration - bookRoutes', () => {
  describe('POST /api/books (solo admin)', () => {
    test('debe crear un libro con token admin (201)', async () => {
      Book.create.mockResolvedValue({
        _id: '507f1f77bcf86cd799439011',
        ...bookData
      });

      const res = await request(app)
        .post('/api/books')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...bookData, isbn: '978-0132350885' });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('_id');
    });

    test('debe devolver 401 sin token', async () => {
      const res = await request(app)
        .post('/api/books')
        .send({ ...bookData, isbn: '978-0132350885' });
      expect(res.status).toBe(401);
    });

    test('debe devolver 403 con rol cliente', async () => {
      const res = await request(app)
        .post('/api/books')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ ...bookData, isbn: '978-0132350885' });
      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/books (público)', () => {
    test('debe listar libros (200)', async () => {
      Book.find.mockReturnValue(
        createMockQuery([{ ...bookData, _id: '507f1f77bcf86cd799439011' }])
      );
      const res = await request(app).get('/api/books');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
    });
  });

  describe('GET /api/books/:id (público)', () => {
    test('debe devolver libro por ID válido (200)', async () => {
      Book.findById.mockReturnValue(
        createMockQuery({ ...bookData, _id: '507f1f77bcf86cd799439011' })
      );
      const res = await request(app).get('/api/books/507f1f77bcf86cd799439011');
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe(bookData.title);
    });

    test('debe devolver 404 si no existe', async () => {
      Book.findById.mockReturnValue(createMockQuery(null));
      const res = await request(app).get('/api/books/000000000000000000000000');
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/books/:id (solo admin)', () => {
    test('debe actualizar un libro (200)', async () => {
      Book.findByIdAndUpdate.mockResolvedValue({
        ...bookData,
        _id: '507f1f77bcf86cd799439011',
        title: 'Título Actualizado'
      });
      const res = await request(app)
        .put('/api/books/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Título Actualizado' });
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Título Actualizado');
    });

    test('debe devolver 403 con rol cliente', async () => {
      const res = await request(app)
        .put('/api/books/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ title: 'X' });
      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/books/:id (solo admin)', () => {
    test('debe eliminar un libro (200)', async () => {
      Book.findByIdAndDelete.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });
      const res = await request(app)
        .delete('/api/books/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });

    test('debe devolver 403 con rol cliente', async () => {
      const res = await request(app)
        .delete('/api/books/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${clientToken}`);
      expect(res.status).toBe(403);
    });
  });
});
