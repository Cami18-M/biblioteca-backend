const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const errorHandler = require('./middlewares/errorMiddleware');

const app = express();

// Cualquier subdominio de *.onrender.com (producción, staging, previews, etc.)
const ONRENDER_SUBDOMAIN_REGEX = /^https?:\/\/[a-zA-Z0-9-]+(?:[.][a-zA-Z0-9-]+)*[.]onrender[.]com$/;

const corsOptions = {
  origin: function (origin, callback) {
    // Permitir peticiones sin origen (server-to-server, curl, apps móviles)
    if (!origin) return callback(null, true);

    // Normalizamos sin barra final para comparar correctamente
    const normalizedOrigin = origin.replace(/\/+$/, '');

    // Lista blanca explícita (se reevalúa por petición para leer process.env.FRONTEND_URL)
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      'https://biblioteca-frontend-hd3h.onrender.com',
      'https://biblioteca-frontend-staging.onrender.com',
      'http://localhost:5173',
    ]
      .filter(Boolean)
      .map((entry) => entry.replace(/\/+$/, ''));

    const isAllowed =
      allowedOrigins.includes(normalizedOrigin) ||
      ONRENDER_SUBDOMAIN_REGEX.test(normalizedOrigin);

    if (isAllowed) return callback(null, true);

    return callback(new Error(`Origen no permitido por CORS: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// ============================================
// RUTAS DE AUTENTICACIÓN (públicas)
// ============================================
app.use('/api/auth', require('./routes/authRoutes'));

// ============================================
// RUTAS DE USUARIO (Arquitectura en capas)
// ============================================
app.use('/api/users', require('./routes/userRoutes'));

// ============================================
// RUTAS DEL CATÁLOGO DE LIBROS (Arquitectura en capas)
// ============================================
app.use('/api/books', require('./routes/bookRoutes'));

// ============================================
// RUTAS TRANSACCIONALES DE PRÉSTAMOS
// Protegidas con authMiddleware dentro de transactionRoutes
// ============================================
app.use('/api/transactions', require('./routes/transactionRoutes'));


// ============================================
// RUTAS DE PRUEBA PARA MANEJO DE ERRORES
// ============================================

/**
 * Ruta que lanza un error a PROPÓSITO para probar el middleware de errores
 * Accede a: GET http://localhost:5000/test-error
 */
app.get('/test-error', (req, res, next) => {
  // ERROR INTENCIONAL - Esto es una prueba deliberada
  throw new Error('Prueba de error intencional desde /test-error');
});

/**
 * Ruta que lanza un error con status code personalizado
 * Accede a: GET http://localhost:5000/test-error-400
 */
app.get('/test-error-400', (req, res, next) => {
  const error = new Error('Error de validación (simulado)');
  error.statusCode = 400; // Código de estado personalizado
  throw error;
});

// ============================================
// MANEJO DE RUTAS NO ENCONTRADAS (404)
// ============================================
// Este middleware captura TODAS las rutas no definidas y lanza un error
// para que sea manejado por nuestro errorMiddleware (respuesta JSON)
app.use((req, res, next) => {
  const error = new Error(`Ruta no encontrada: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error); // Pasa el error al middleware de manejo de errores
});

// ============================================
// MIDDLEWARE DE MANEJO DE ERRORES (ÚLTIMO)
// ============================================
app.use(errorHandler);

module.exports = app;