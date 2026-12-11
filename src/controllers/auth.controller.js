const authService = require('../services/auth.service');

const registrar = async (req, res, next) => {
  try {
    const usuario = await authService.registrarUsuario(req.body);
    return res.status(201).json({
      ok: true,
      mensaje: 'Usuario registrado exitosamente.',
      data: usuario
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { token, usuario } = await authService.iniciarSesion(req.body);
    return res.status(200).json({
      ok: true,
      mensaje: 'Inicio de sesión exitoso.',
      token,
      usuario
    });
  } catch (error) {
    next(error);
  }
};

const perfil = async (req, res, next) => {
  try {
    const usuario = await authService.obtenerPerfil(req.user.id);
    return res.status(200).json({
      ok: true,
      data: usuario
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { registrar, login, perfil };
