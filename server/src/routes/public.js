const express = require('express');
const validateRequest = require('../middlewares/validateRequest');
const {
  getPublicEventHandler,
  registerParticipantHandler,
  getRegistrationStatusHandler,
  joinEventHandler,
} = require('../modules/publicRegistration/controller');
const {
  registerParticipantValidators,
  registrationStatusValidators,
  joinValidators,
} = require('../modules/publicRegistration/validators');

const router = express.Router();

router.get('/events/:slug', getPublicEventHandler);
router.post(
  '/events/:slug/register',
  registerParticipantValidators,
  validateRequest,
  registerParticipantHandler
);
router.get(
  '/events/:slug/registration-status',
  registrationStatusValidators,
  validateRequest,
  getRegistrationStatusHandler
);
router.get('/events/:slug/join', joinValidators, validateRequest, joinEventHandler);

module.exports = router;
