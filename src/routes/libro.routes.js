const { Router } = require('express');
const libroController = require('../controllers/libro.controller');
const { validarLibro } = require('../validators/libro.validator');
const { verificarToken, verificarRol } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

const router = Router();

// Rutas públicas de consulta del catálogo
router.get('/', libroController.listar);
router.get('/:id', libroController.obtenerPorId);

// Rutas protegidas solo para ADMIN
router.post(
  '/',
  verificarToken,
  verificarRol(['ADMIN']),
  upload.single('portada'),
  validarLibro,
  libroController.crear
);

router.put(
  '/:id',
  verificarToken,
  verificarRol(['ADMIN']),
  upload.single('portada'),
  validarLibro,
  libroController.actualizar
);

router.delete(
  '/:id',
  verificarToken,
  verificarRol(['ADMIN']),
  libroController.eliminar
);

module.exports = router;
