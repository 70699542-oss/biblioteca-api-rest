const validarCrearPrestamo = (req, res, next) => {
  const { libro_id, dias_prestamo } = req.body;

  if (!libro_id || Number.isNaN(Number(libro_id)) || Number(libro_id) <= 0) {
    return res.status(400).json({ ok: false, mensaje: 'Debe enviar un ID de libro válido.' });
  }

  if (dias_prestamo !== undefined) {
    const dias = Number(dias_prestamo);
    if (Number.isNaN(dias) || !Number.isInteger(dias) || dias < 1 || dias > 30) {
      return res.status(400).json({ ok: false, mensaje: 'Los días de préstamo deben estar entre 1 y 30.' });
    }
  }

  next();
};

module.exports = { validarCrearPrestamo };
