const request = require('supertest');
const app = require('../../src/app');

// Orígenes que DEBEN ser aceptados por la política CORS (ticket BUG-02)
const allowedOrigins = [
  'https://biblioteca-frontend-hd3h.onrender.com',
  'https://biblioteca-frontend-staging.onrender.com',
  'http://localhost:5173',
  'https://cualquier-subdominio.onrender.com',
  'https://otro-preview.onrender.com',
];

// Orígenes que NO deben ser aceptados
const disallowedOrigins = [
  'https://malicioso.example.com',
  'http://localhost:3000',
  'http://evil.onrender.com.evil.com',
];

describe('Integration - CORS (BUG-02)', () => {
  describe.each(allowedOrigins)('origen permitido: %s', (origin) => {
    test('debe reflejar el origen en Access-Control-Allow-Origin', async () => {
      const res = await request(app).get('/api/auth/login').set('Origin', origin);
      expect(res.headers['access-control-allow-origin']).toBe(origin);
      expect(res.headers['access-control-allow-credentials']).toBe('true');
    });

    test('debe responder el preflight OPTIONS con métodos y cabeceras permitidas', async () => {
      const res = await request(app)
        .options('/api/auth/login')
        .set('Origin', origin)
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'Content-Type,Authorization');

      expect(res.status).toBe(204);
      expect(res.headers['access-control-allow-origin']).toBe(origin);
      expect(res.headers['access-control-allow-methods']).toContain('GET');
      expect(res.headers['access-control-allow-methods']).toContain('POST');
      expect(res.headers['access-control-allow-methods']).toContain('PUT');
      expect(res.headers['access-control-allow-methods']).toContain('PATCH');
      expect(res.headers['access-control-allow-methods']).toContain('DELETE');
      expect(res.headers['access-control-allow-methods']).toContain('OPTIONS');
      expect(res.headers['access-control-allow-headers']).toContain('Authorization');
    });
  });

  describe.each(disallowedOrigins)('origen NO permitido: %s', (origin) => {
    test('NO debe incluir Access-Control-Allow-Origin', async () => {
      const res = await request(app).get('/api/auth/login').set('Origin', origin);
      expect(res.headers['access-control-allow-origin']).toBeUndefined();
    });
  });

  describe('process.env.FRONTEND_URL', () => {
    afterEach(() => {
      delete process.env.FRONTEND_URL;
    });

    test('debe permitir el origen definido en FRONTEND_URL (sin barra final)', async () => {
      process.env.FRONTEND_URL = 'https://biblioteca-frontend-hd3h.onrender.com/';
      const res = await request(app)
        .get('/api/auth/login')
        .set('Origin', 'https://biblioteca-frontend-hd3h.onrender.com');
      expect(res.headers['access-control-allow-origin']).toBe(
        'https://biblioteca-frontend-hd3h.onrender.com'
      );
    });

    test('debe permitir el origen de FRONTEND_URL aunque esté configurado sin barra final', async () => {
      process.env.FRONTEND_URL = 'https://biblioteca-frontend-custom.onrender.com';
      const res = await request(app)
        .get('/api/auth/login')
        .set('Origin', 'https://biblioteca-frontend-custom.onrender.com');
      expect(res.headers['access-control-allow-origin']).toBe(
        'https://biblioteca-frontend-custom.onrender.com'
      );
    });
  });

  test('debe permitir peticiones sin Origin (curl / apps móviles)', async () => {
    const res = await request(app).get('/api/auth/login');
    // Sin Origin no hay bloqueo por CORS: la petición avanza y el route responde (404 al ser GET)
    expect([404, 400]).toContain(res.status);
  });
});
