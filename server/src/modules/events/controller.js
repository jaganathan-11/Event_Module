const asyncHandler = require('../../middlewares/asyncHandler');
const { createEvent, getEvents, getEventById } = require('./service');
const participantService = require('../participants/service');

const createEventHandler = asyncHandler(async (req, res) => {
  const event = await createEvent(req.body, req.file);
  res.status(201).json(event);
});

const getEventsHandler = asyncHandler(async (_req, res) => {
  const events = await getEvents();
  res.json(events);
});

const getEventHandler = asyncHandler(async (req, res) => {
  const event = await getEventById(req.params.id);
  res.json(event);
});

const getParticipantsHandler = asyncHandler(async (req, res) => {
  const participants = await participantService.listParticipantsForEvent(req.params.id);
  res.json(participants);
});

const exportParticipantsHandler = asyncHandler(async (req, res) => {
  const { csv, fileName } = await participantService.exportParticipantsForEvent(req.params.id);
  res.header('Content-Type', 'text/csv');
  res.attachment(fileName);
  res.send(csv);
});

module.exports = {
  createEventHandler,
  getEventsHandler,
  getEventHandler,
  getParticipantsHandler,
  exportParticipantsHandler,
};
