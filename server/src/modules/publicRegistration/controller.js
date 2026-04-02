const asyncHandler = require('../../middlewares/asyncHandler');
const publicRegistrationService = require('./service');

const getPublicEventHandler = asyncHandler(async (req, res) => {
  const event = await publicRegistrationService.getEventBySlug(req.params.slug);
  res.json(event);
});

const registerParticipantHandler = asyncHandler(async (req, res) => {
  const result = await publicRegistrationService.registerParticipant(req.params.slug, req.body);
  res.status(result.httpStatus).json(result.payload);
});

const getRegistrationStatusHandler = asyncHandler(async (req, res) => {
  const result = await publicRegistrationService.getRegistrationStatus(req.params.slug, req.query.email);
  res.json(result);
});

const joinEventHandler = asyncHandler(async (req, res) => {
  const result = await publicRegistrationService.getJoinLink(req.params.slug, req.query.email);
  res.json(result);
});

module.exports = {
  getPublicEventHandler,
  registerParticipantHandler,
  getRegistrationStatusHandler,
  joinEventHandler,
};
