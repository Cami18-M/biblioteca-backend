const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

// Rutas del catálogo de libros bajo /api/books

/**
 * POST /api/books - Registrar un libro en el catálogo (solo admin)
 */
router.post('/', authMiddleware, adminMiddleware, bookController.createBook);

/**
 * GET /api/books - Listar libros (público; filtros: category, author, title, search, available)
 */
router.get('/', bookController.getAllBooks);

/**
 * GET /api/books/:id - Obtener un libro por ID (público)
 */
router.get('/:id', bookController.getBookById);

/**
 * PUT /api/books/:id - Actualizar un libro por ID (solo admin)
 */
router.put('/:id', authMiddleware, adminMiddleware, bookController.updateBook);

/**
 * DELETE /api/books/:id - Eliminar un libro por ID (solo admin)
 */
router.delete('/:id', authMiddleware, adminMiddleware, bookController.deleteBook);

module.exports = router;
