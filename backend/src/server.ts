import app from './app.js';
import { env } from './config/env.js';

async function start(): Promise<void> {
  // Attempt DB connection; do not block startup on success so the dev-only
  // auth path (/api/dev/login) and other endpoints remain reachable without
  // a running MongoDB instance (e.g. when Docker Desktop is off).
  try {
    const { connectDB: connect } = await import('./config/db.js');
    await connect();
  } catch (dbErr) {
    console.warn('[WARN] MongoDB unavailable — some features disabled until database is connected.');
    console.warn(dbErr instanceof Error ? dbErr.message : String(dbErr));
  }

  app.listen(env.port, () => {
    console.log(`🚀 Server running at http://localhost:${env.port}`);
    console.log(`📚 API docs at http://localhost:${env.port}/api-docs`);
    console.log(`🏥 Health check at http://localhost:${env.port}/health`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
