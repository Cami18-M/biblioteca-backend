const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

// Todas las rutas de usuarios son exclusivas para administradores
router.use(authMiddleware, adminMiddleware);

// Rutas de usuario bajo /api/users

/**
 * POST /api/users - Crear un nuevo usuario (admin)
 */
router.post('/', userController.createUser);

/**
 * GET /api/users - Obtener todos los usuarios (admin)
 */
router.get('/', userController.getAllUsers);

/**
 * GET /api/users/email/:email - Obtener un usuario por email (admin)
 */
router.get('/email/:email', userController.getUserByEmail);

/**
 * GET /api/users/:id - Obtener un usuario por ID (admin)
 */
router.get('/:id', userController.getUserById);

/**
 * PUT /api/users/:id - Actualizar un usuario por ID (admin)
 */
router.put('/:id', userController.updateUser);

/**
 * DELETE /api/users/:id - Eliminar un usuario por ID (admin)
 */
router.delete('/:id', userController.deleteUser);

module.exports = router;
