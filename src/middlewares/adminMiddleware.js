/**
 * Middleware de autorización por rol.
 * Debe ejecutarse DESPUÉS de authMiddleware (requiere req.user).
 * Solo permite el paso a usuarios con rol 'admin'.
 */
const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: { message: 'Acceso denegado. Token no proporcionado' }
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: { message: 'Acceso restringido. Se requiere rol de administrador' }
    });
  }

  next();
};

module.exports = adminMiddleware;
