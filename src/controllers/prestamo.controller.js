const prestamoService = require('../services/prestamo.service');

const crear = async (req, res, next) => {
  try {
    const prestamo = await prestamoService.solicitarPrestamo({
      usuario_id: req.user.id,
      libro_id: req.body.libro_id,
      dias_prestamo: req.body.dias_prestamo
    });

    return res.status(201).json({
      ok: true,
      mensaje: 'Préstamo registrado exitosamente.',
      data: prestamo
    });
  } catch (error) {
    next(error);
  }
};

const devolver = async (req, res, next) => {
  try {
    const prestamo = await prestamoService.registrarDevolucion({
      prestamo_id: req.params.id,
      usuario: req.user
    });

    return res.status(200).json({
      ok: true,
      mensaje: 'Libro devuelto y stock actualizado.',
      data: prestamo
    });
  } catch (error) {
    next(error);
  }
};

const listar = async (req, res, next) => {
  try {
    const prestamos = await prestamoService.obtenerPrestamos(req.user);
    return res.status(200).json({
      ok: true,
      data: prestamos
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { crear, devolver, listar };