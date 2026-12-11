const { pool } = require('../config/db');

const listarLibros = async ({ page = 1, limit = 10, categoria, search }) => {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params = [];

  if (categoria) {
    whereClause += ' AND categoria = ?';
    params.push(categoria);
  }

  if (search) {
    whereClause += ' AND (titulo LIKE ? OR autor LIKE ? OR isbn LIKE ?)';
    const termino = `%${search}%`;
    params.push(termino, termino, termino);
  }

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM libros ${whereClause}`,
    params
  );
  const total = countRows[0].total;

  const [rows] = await pool.query(
    `SELECT id, isbn, titulo, autor, categoria, stock_total, stock_disponible, portada_url, creado_en
     FROM libros ${whereClause}
     ORDER BY id DESC
     LIMIT ? OFFSET ?`,
    [...params, Number(limit), Number(offset)]
  );

  return { rows, total };
};

const buscarPorId = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, isbn, titulo, autor, categoria, stock_total, stock_disponible, portada_url, creado_en FROM libros WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

const crearLibro = async ({ isbn, titulo, autor, categoria, stock_total, portada_url }) => {
  const [result] = await pool.query(
    `INSERT INTO libros (isbn, titulo, autor, categoria, stock_total, stock_disponible, portada_url)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [isbn, titulo, autor, categoria, stock_total, stock_total, portada_url]
  );
  return result.insertId;
};

const actualizarLibro = async (id, { isbn, titulo, autor, categoria, stock_total, stock_disponible, portada_url }) => {
  const [result] = await pool.query(
    `UPDATE libros
     SET isbn = ?, titulo = ?, autor = ?, categoria = ?, stock_total = ?, stock_disponible = ?, portada_url = ?
     WHERE id = ?`,
    [isbn, titulo, autor, categoria, stock_total, stock_disponible, portada_url, id]
  );
  return result.affectedRows > 0;
};

const eliminarLibro = async (id) => {
  try {
    const [result] = await pool.query('DELETE FROM libros WHERE id = ?', [id]);
    return result.affectedRows > 0;
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      const err = new Error('No se puede eliminar este libro porque tiene préstamos registrados.');
      err.statusCode = 409;
      throw err;
    }
    throw error;
  }
};

module.exports = {
  listarLibros,
  buscarPorId,
  crearLibro,
  actualizarLibro,
  eliminarLibro
};
