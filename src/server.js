'use strict';

const app = require('./app');

const PORT = process.env.PORT || 3000;

// Initialize database and seed data on startup
try {
  require('./database/seed');
} catch (err) {
  console.error('Seed error (non-fatal):', err.message);
}

app.listen(PORT, '0.0.0.0', () => {
  const env = process.env.NODE_ENV || 'development';
  console.log(`[TokoPK] Server running on port ${PORT} (${env})`);
  if (env !== 'production') {
    console.log(`[TokoPK] Local: http://localhost:${PORT}`);
  }
});
