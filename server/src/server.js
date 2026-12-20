import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 5001;

async function start() {
  await connectDB();

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`ApproveDesk API server running on http://localhost:${PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('Failed to start ApproveDesk API server:', err.message);
  process.exit(1);
});
