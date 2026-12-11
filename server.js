if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
  
}const app = require('./src/app');
const { probarConexionDB } = require('./src/config/db');

const requiredEnv = ['PORT', 'DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];
for (const envVar of requiredEnv) {
  if (!process.env[envVar]) {
    console.error(`❌ [ERROR CRÍTICO]: Falta la variable de entorno: ${envVar}`);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 3000;

probarConexionDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Servidor API Biblioteca Técnica corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ No se pudo conectar a MySQL:', err.message);
    process.exit(1);
  });
