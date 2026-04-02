const express = require('express');
const { getHostsHandler } = require('../modules/meta/controller');

const router = express.Router();

router.get('/hosts', getHostsHandler);

module.exports = router;
