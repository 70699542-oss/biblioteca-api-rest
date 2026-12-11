const libroService = require('../services/libro.service');

const listar = async (req, res, next) => {
  try {
    const { page, limit, categoria, search } = req.query;
    const resultado = await libroService.obtenerCatalogo({ page, limit, categoria, search });
    return res.status(200).json({
      ok: true,
      data: resultado.libros,
      paginacion: resultado.paginacion
    });
  } catch (error) {
    next(error);
  }
};

const obtenerPorId = async (req, res, next) => {
  try {
    const libro = await libroService.obtenerLibroPorId(req.params.id);
    return res.status(200).json({ ok: true, data: libro });
  } catch (error) {
    next(error);
  }
};

const crear = async (req, res, next) => {
  try {
    const libro = await libroService.registrarLibro(req.body, req.file);
    return res.status(201).json({
      ok: true,
      mensaje: 'Libro registrado en el catálogo.',
      data: libro
    });
  } catch (error) {
    next(error);
  }
};

const actualizar = async (req, res, next) => {
  try {
    const libro = await libroService.editarLibro(req.params.id, req.body, req.file);
    return res.status(200).json({
      ok: true,
      mensaje: 'Libro actualizado correctamente.',
      data: libro
    });
  } catch (error) {
    next(error);
  }
};

const eliminar = async (req, res, next) => {
  try {
    await libroService.borrarLibro(req.params.id);
    return res.status(200).json({
      ok: true,
      mensaje: 'Libro eliminado del catálogo.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };
