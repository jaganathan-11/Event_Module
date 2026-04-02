require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/eventdemo',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  defaultMeetingLink:
    process.env.DEFAULT_MEETING_LINK || 'https://meet.google.com/pkn-zptw-yjt?authuser=4',
};
