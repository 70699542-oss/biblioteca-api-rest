const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/auth.controller');
const { validarRegistro, validarLogin } = require('../validators/auth.validator');
const { verificarToken } = require('../middlewares/auth.middleware');

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10,
  message: { ok: false, mensaje: 'Demasiados intentos de inicio de sesión. Espere 1 minuto.' }
});

router.post('/register', validarRegistro, authController.registrar);
router.post('/login', loginLimiter, validarLogin, authController.login);
router.get('/perfil', verificarToken, authController.perfil);

module.exports = router;