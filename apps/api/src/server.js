import { app } from './app.js';
import { config } from './config/index.js';
import { prisma } from './db/prisma.js';

const PORT = config.PORT;
const HOST = config.HOST;

const server = app.listen(PORT, HOST, () => {
  console.log('====================================================');
  console.log(`BharatEcommerce API Server listening on ${HOST}:${PORT}`);
  console.log(`Environment: ${config.NODE_ENV}`);
  console.log(`Health endpoint: http://localhost:${PORT}/api/v1/health`);
  console.log('====================================================');
});

// Graceful Shutdown
async function shutdown(signal) {
  console.log(`\nReceived ${signal}. Gracefully shutting down...`);

  server.close(async () => {
    console.log('HTTP server closed.');
    try {
      await prisma.$disconnect();
      console.log('Database connections closed.');
      process.exit(0);
    } catch (err) {
      console.error('Error during database disconnect:', err);
      process.exit(1);
    }
  });

  // Force close after 10 seconds if graceful shutdown hangs
  setTimeout(() => {
    console.error('Forced shutdown due to timeout.');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
