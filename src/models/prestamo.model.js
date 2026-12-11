const { pool } = require('../config/db');

const crearPrestamoConTransaccion = async ({ usuario_id, libro_id, dias_prestamo = 7 }) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Bloquear la fila del libro durante la transacción (FOR UPDATE)
    const [libros] = await connection.query(
      'SELECT id, titulo, stock_disponible FROM libros WHERE id = ? FOR UPDATE',
      [libro_id]
    );

    if (libros.length === 0) {
      const error = new Error('El libro solicitado no existe.');
      error.statusCode = 404;
      throw error;
    }

    const libro = libros[0];

    // 2. Validar stock disponible (Regla de negocio crítica -> 409 Conflict)
    if (libro.stock_disponible <= 0) {
      const error = new Error(`El libro "${libro.titulo}" está agotado (stock disponible: 0).`);
      error.statusCode = 409;
      throw error;
    }

    // 3. Evitar que el mismo usuario tenga dos préstamos ACTIVOS del mismo libro
    const [duplicados] = await connection.query(
      "SELECT id FROM prestamos WHERE usuario_id = ? AND libro_id = ? AND estado = 'ACTIVO'",
      [usuario_id, libro_id]
    );

    if (duplicados.length > 0) {
      const error = new Error('Ya tienes un préstamo activo para este libro.');
      error.statusCode = 409;
      throw error;
    }

    // 4. Registrar el préstamo
    const [insertResult] = await connection.query(
      `INSERT INTO prestamos (usuario_id, libro_id, fecha_prestamo, fecha_limite, estado)
       VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), 'ACTIVO')`,
      [usuario_id, libro_id, Number(dias_prestamo)]
    );

    // 5. Descontar 1 unidad al stock disponible
    await connection.query(
      'UPDATE libros SET stock_disponible = stock_disponible - 1 WHERE id = ?',
      [libro_id]
    );

    await connection.commit();
    return insertResult.insertId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const devolverPrestamoConTransaccion = async ({ prestamo_id, usuario_id, esAdmin }) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Bloquear el préstamo
    const [prestamos] = await connection.query(
      'SELECT id, usuario_id, libro_id, estado FROM prestamos WHERE id = ? FOR UPDATE',
      [prestamo_id]
    );

    if (prestamos.length === 0) {
      const error = new Error('Préstamo no encontrado.');
      error.statusCode = 404;
      throw error;
    }

    const prestamo = prestamos[0];

    // 2. Validar propiedad (un LECTOR solo puede devolver sus propios préstamos)
    if (!esAdmin && prestamo.usuario_id !== usuario_id) {
      const error = new Error('No tienes permiso para devolver un préstamo de otro usuario.');
      error.statusCode = 403;
      throw error;
    }

    // 3. Validar que no esté ya devuelto
    if (prestamo.estado === 'DEVUELTO') {
      const error = new Error('Este préstamo ya fue marcado como DEVUELTO.');
      error.statusCode = 409;
      throw error;
    }

    // 4. Actualizar préstamo y devolver +1 al stock del libro
    await connection.query(
      "UPDATE prestamos SET estado = 'DEVUELTO', fecha_devolucion = CURDATE() WHERE id = ?",
      [prestamo_id]
    );

    await connection.query(
      'UPDATE libros SET stock_disponible = stock_disponible + 1 WHERE id = ?',
      [prestamo.libro_id]
    );

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const listarPrestamos = async ({ usuario_id, esAdmin }) => {
  let query = `
    SELECT
      p.id,
      p.usuario_id,
      u.nombre AS usuario_nombre,
      u.email AS usuario_email,
      p.libro_id,
      l.isbn AS libro_isbn,
      l.titulo AS libro_titulo,
      l.autor AS libro_autor,
      l.portada_url AS libro_portada,
      p.fecha_prestamo,
      p.fecha_limite,
      p.fecha_devolucion,
      p.estado
    FROM prestamos p
    INNER JOIN usuarios u ON p.usuario_id = u.id
    INNER JOIN libros l ON p.libro_id = l.id
  `;
  const params = [];

  if (!esAdmin) {
    query += ' WHERE p.usuario_id = ?';
    params.push(usuario_id);
  }

  query += ' ORDER BY p.id DESC';

  const [rows] = await pool.query(query, params);
  return rows;
};

const buscarPrestamoPorId = async (id) => {
  const [rows] = await pool.query(
    `SELECT
      p.id, p.usuario_id, u.nombre AS usuario_nombre,
      p.libro_id, l.titulo AS libro_titulo,
      p.fecha_prestamo, p.fecha_limite, p.fecha_devolucion, p.estado
     FROM prestamos p
     INNER JOIN usuarios u ON p.usuario_id = u.id
     INNER JOIN libros l ON p.libro_id = l.id
     WHERE p.id = ?`,
    [id]
  );
  return rows[0] || null;
};

module.exports = {
  crearPrestamoConTransaccion,
  devolverPrestamoConTransaccion,
  listarPrestamos,
  buscarPrestamoPorId
};
