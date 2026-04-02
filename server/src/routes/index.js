const express = require('express');
const eventsRoutes = require('./events');
const publicRoutes = require('./public');
const metaRoutes = require('./meta');

const router = express.Router();

router.use('/events', eventsRoutes);
router.use('/public', publicRoutes);
router.use('/meta', metaRoutes);

module.exports = router;
