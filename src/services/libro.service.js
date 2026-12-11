const LibroModel = require('../models/libro.model');

const obtenerCatalogo = async ({ page = 1, limit = 10, categoria, search }) => {
  const paginaActual = Math.max(1, parseInt(page, 10) || 1);
  const limitePorPagina = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

  const { rows, total } = await LibroModel.listarLibros({
    page: paginaActual,
    limit: limitePorPagina,
    categoria: categoria ? categoria.trim() : null,
    search: search ? search.trim() : null
  });

  return {
    libros: rows,
    paginacion: {
      total,
      page: paginaActual,
      limit: limitePorPagina,
      totalPages: Math.ceil(total / limitePorPagina)
    }
  };
};

const obtenerLibroPorId = async (id) => {
  const libro = await LibroModel.buscarPorId(id);
  if (!libro) {
    const error = new Error('Libro no encontrado.');
    error.statusCode = 404;
    throw error;
  }
  return libro;
};

const registrarLibro = async (datos, archivoPortada) => {
  const portada_url = archivoPortada ? `/uploads/${archivoPortada.filename}` : null;
  const stockNum = Number(datos.stock_total);

  const nuevoId = await LibroModel.crearLibro({
    isbn: datos.isbn.trim(),
    titulo: datos.titulo.trim(),
    autor: datos.autor.trim(),
    categoria: datos.categoria.trim(),
    stock_total: stockNum,
    portada_url
  });

  return await LibroModel.buscarPorId(nuevoId);
};

const editarLibro = async (id, datos, archivoPortada) => {
  const libroActual = await LibroModel.buscarPorId(id);
  if (!libroActual) {
    const error = new Error('Libro no encontrado.');
    error.statusCode = 404;
    throw error;
  }

  const stockTotal = Number(datos.stock_total);
  const stockDisponible = datos.stock_disponible !== undefined
    ? Number(datos.stock_disponible)
    : libroActual.stock_disponible;

  if (stockDisponible < 0 || stockDisponible > stockTotal) {
    const error = new Error('El stock disponible no puede ser menor a 0 ni mayor al stock total.');
    error.statusCode = 400;
    throw error;
  }

  const portada_url = archivoPortada
    ? `/uploads/${archivoPortada.filename}`
    : libroActual.portada_url;

  await LibroModel.actualizarLibro(id, {
    isbn: datos.isbn.trim(),
    titulo: datos.titulo.trim(),
    autor: datos.autor.trim(),
    categoria: datos.categoria.trim(),
    stock_total: stockTotal,
    stock_disponible: stockDisponible,
    portada_url
  });

  return await LibroModel.buscarPorId(id);
};

const borrarLibro = async (id) => {
  const eliminado = await LibroModel.eliminarLibro(id);
  if (!eliminado) {
    const error = new Error('Libro no encontrado.');
    error.statusCode = 404;
    throw error;
  }
  return true;
};

module.exports = {
  obtenerCatalogo,
  obtenerLibroPorId,
  registrarLibro,
  editarLibro,
  borrarLibro
};