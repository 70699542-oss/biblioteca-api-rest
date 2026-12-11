const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UsuarioModel = require('../models/usuario.model');

const registrarUsuario = async ({ nombre, email, password, rol = 'LECTOR' }) => {
  const existente = await UsuarioModel.buscarPorEmail(email);
  if (existente) {
    const error = new Error('El correo electrónico ya está registrado.');
    error.statusCode = 409;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const id = await UsuarioModel.crearUsuario({
    nombre: nombre.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    rol
  });

  return { id, nombre: nombre.trim(), email: email.trim().toLowerCase(), rol };
};

const iniciarSesion = async ({ email, password }) => {
  const usuario = await UsuarioModel.buscarPorEmail(email.trim().toLowerCase());
  if (!usuario) {
    const error = new Error('Credenciales inválidas.');
    error.statusCode = 401;
    throw error;
  }

  const passwordValido = await bcrypt.compare(password, usuario.password_hash);
  if (!passwordValido) {
    const error = new Error('Credenciales inválidas.');
    error.statusCode = 401;
    throw error;
  }

  const payload = {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  });

  return { token, usuario: payload };
};

const obtenerPerfil = async (usuarioId) => {
  const usuario = await UsuarioModel.buscarPorId(usuarioId);
  if (!usuario) {
    const error = new Error('Usuario no encontrado.');
    error.statusCode = 404;
    throw error;
  }
  return usuario;
};

module.exports = { registrarUsuario, iniciarSesion, obtenerPerfil };