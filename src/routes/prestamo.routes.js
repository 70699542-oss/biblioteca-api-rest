const { Router } = require('express');
const prestamoController = require('../controllers/prestamo.controller');
const { validarCrearPrestamo } = require('../validators/prestamo.validator');
const { verificarToken } = require('../middlewares/auth.middleware');

const router = Router();

// Todas las rutas de préstamos requieren usuario autenticado (JWT)
router.use(verificarToken);

router.get('/', prestamoController.listar);
router.post('/', validarCrearPrestamo, prestamoController.crear);
router.patch('/:id/devolver', prestamoController.devolver);

module.exports = router;