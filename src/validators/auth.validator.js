const validarRegistro = (req, res, next) => {
  const { nombre, email, password, rol } = req.body;

  if (!nombre || nombre.trim().length < 3) {
    return res.status(400).json({ ok: false, mensaje: 'El nombre es obligatorio (mínimo 3 caracteres).' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ ok: false, mensaje: 'Debe ingresar un correo electrónico válido.' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ ok: false, mensaje: 'La contraseña debe tener al menos 6 caracteres.' });
  }

  if (rol && !['ADMIN', 'LECTOR'].includes(rol)) {
    return res.status(400).json({ ok: false, mensaje: 'El rol debe ser ADMIN o LECTOR.' });
  }

  next();
};

const validarLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ ok: false, mensaje: 'Email y contraseña son obligatorios.' });
  }

  next();
};

module.exports = { validarRegistro, validarLogin };