const { pool } = require('../config/db');

const buscarPorEmail = async (email) => {
  const [rows] = await pool.query(
    'SELECT id, nombre, email, password_hash, rol, creado_en FROM usuarios WHERE email = ?',
    [email]
  );
  return rows[0] || null;
};

const buscarPorId = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, nombre, email, rol, creado_en FROM usuarios WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

const crearUsuario = async ({ nombre, email, passwordHash, rol }) => {
  const [result] = await pool.query(
    'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)',
    [nombre, email, passwordHash, rol]
  );
  return result.insertId;
};

module.exports = { buscarPorEmail, buscarPorId, crearUsuario };