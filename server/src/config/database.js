const mongoose = require('mongoose');
const { mongoUri } = require('./env');

async function connectDatabase() {
  return mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
}

function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}

module.exports = { connectDatabase, isDatabaseReady };
