const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

// Seguridad HTTP y permiso para cargar imágenes de portadas
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 200 : 5000,
  message: { ok: false, mensaje: 'Demasiadas peticiones desde esta IP, intenta más tarde.' }
});
app.use('/api', globalLimiter);

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Verificación de estado
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    estado: 'activo',
    servicio: 'API Biblioteca Técnica',
    entorno: process.env.NODE_ENV || 'development'
  });
});

// Rutas de la API REST
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/libros', require('./routes/libro.routes'));
app.use('/api/prestamos', require('./routes/prestamo.routes'));

// Middleware global de errores
app.use(errorMiddleware);

module.exports = app;
