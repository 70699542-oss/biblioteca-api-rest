const validarLibro = (req, res, next) => {
  const { isbn, titulo, autor, categoria, stock_total } = req.body;

  if (!isbn || isbn.trim().length < 5) {
    return res.status(400).json({ ok: false, mensaje: 'El ISBN es obligatorio (mínimo 5 caracteres).' });
  }

  if (!titulo || titulo.trim().length < 2) {
    return res.status(400).json({ ok: false, mensaje: 'El título del libro es obligatorio.' });
  }

  if (!autor || autor.trim().length < 2) {
    return res.status(400).json({ ok: false, mensaje: 'El autor es obligatorio.' });
  }

  if (!categoria || categoria.trim().length < 2) {
    return res.status(400).json({ ok: false, mensaje: 'La categoría es obligatoria.' });
  }

  const stockNum = Number(stock_total);
  if (stock_total === undefined || Number.isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
    return res.status(400).json({ ok: false, mensaje: 'El stock total debe ser un número entero mayor o igual a 0.' });
  }

  next();
};

module.exports = { validarLibro };
