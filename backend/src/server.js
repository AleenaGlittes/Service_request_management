const getEnv = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');

const startServer = async () => {
  const env = getEnv();

  await connectDB(env.MONGO_URI);
  // eslint-disable-next-line no-console
  console.log('Connected to MongoDB');

  const server = app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal) => {
    // eslint-disable-next-line no-console
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
