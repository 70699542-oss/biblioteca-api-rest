const PrestamoModel = require('../models/prestamo.model');

const solicitarPrestamo = async ({ usuario_id, libro_id, dias_prestamo = 7 }) => {
  const prestamoId = await PrestamoModel.crearPrestamoConTransaccion({
    usuario_id,
    libro_id: Number(libro_id),
    dias_prestamo: Number(dias_prestamo) || 7
  });

  return await PrestamoModel.buscarPrestamoPorId(prestamoId);
};

const registrarDevolucion = async ({ prestamo_id, usuario }) => {
  const esAdmin = usuario.rol === 'ADMIN';

  await PrestamoModel.devolverPrestamoConTransaccion({
    prestamo_id: Number(prestamo_id),
    usuario_id: usuario.id,
    esAdmin
  });

  return await PrestamoModel.buscarPrestamoPorId(prestamo_id);
};

const obtenerPrestamos = async (usuario) => {
  const esAdmin = usuario.rol === 'ADMIN';
  return await PrestamoModel.listarPrestamos({
    usuario_id: usuario.id,
    esAdmin
  });
};

module.exports = {
  solicitarPrestamo,
  registrarDevolucion,
  obtenerPrestamos
};