const express = require('express');
const upload = require('../middlewares/upload');
const validateRequest = require('../middlewares/validateRequest');
const {
  createEventHandler,
  getEventsHandler,
  getEventHandler,
  getParticipantsHandler,
  exportParticipantsHandler,
} = require('../modules/events/controller');
const { eventValidators } = require('../modules/events/validators');

const router = express.Router();

router.post('/', upload.single('image'), eventValidators, validateRequest, createEventHandler);
router.get('/', getEventsHandler);
router.get('/:id', getEventHandler);
router.get('/:id/participants', getParticipantsHandler);
router.get('/:id/participants/export', exportParticipantsHandler);

module.exports = router;
