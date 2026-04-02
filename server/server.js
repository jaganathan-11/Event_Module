const mongoose = require('mongoose');
const createApp = require('./src/app');
const { connectDatabase } = require('./src/config/database');
const { initializeRedis } = require('./src/config/redis');
const { port } = require('./src/config/env');

async function bootstrap() {
  try {
    await connectDatabase();
  } catch (error) {
    console.warn('MongoDB connection is not ready. The API will still start, but data endpoints may fail.');
    console.warn(error.message);
  }

  try {
    await initializeRedis();
  } catch (error) {
    console.warn('Redis connection is not ready. Cache and short-lived eligibility features are disabled.');
    console.warn(error.message);
  }

  const app = createApp();

  app.listen(port, () => {
    console.log(`Event demo API listening on port ${port}`);
  });
}

mongoose.connection.on('error', (error) => {
  console.error('MongoDB connection error:', error.message);
});

bootstrap();
