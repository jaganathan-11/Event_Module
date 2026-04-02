const Redis = require('ioredis');
const { redisUrl } = require('./env');

const redisClient = new Redis(redisUrl, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
});

let initializationAttempted = false;

redisClient.on('error', (error) => {
  console.warn('Redis error:', error.message);
});

async function initializeRedis() {
  if (!initializationAttempted) {
    initializationAttempted = true;
    if (redisClient.status === 'wait') {
      await redisClient.connect();
    }
    if (redisClient.status !== 'ready') {
      await redisClient.ping();
    }
  }

  return redisClient;
}

async function ensureRedis() {
  try {
    await initializeRedis();
    return redisClient.status === 'ready';
  } catch (_error) {
    return false;
  }
}

async function getJson(key) {
  if (!(await ensureRedis())) {
    return null;
  }

  const raw = await redisClient.get(key);
  return raw ? JSON.parse(raw) : null;
}

async function setJson(key, value, ttlSeconds) {
  if (!(await ensureRedis())) {
    return false;
  }

  const payload = JSON.stringify(value);

  if (ttlSeconds) {
    await redisClient.set(key, payload, 'EX', ttlSeconds);
    return true;
  }

  await redisClient.set(key, payload);
  return true;
}

async function getValue(key) {
  if (!(await ensureRedis())) {
    return null;
  }

  return redisClient.get(key);
}

async function setValue(key, value, ttlSeconds) {
  if (!(await ensureRedis())) {
    return false;
  }

  if (ttlSeconds) {
    await redisClient.set(key, value, 'EX', ttlSeconds);
    return true;
  }

  await redisClient.set(key, value);
  return true;
}

module.exports = {
  initializeRedis,
  getJson,
  setJson,
  getValue,
  setValue,
};
