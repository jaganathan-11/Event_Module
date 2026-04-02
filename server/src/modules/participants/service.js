const { Parser } = require('json2csv');
const Participant = require('./model');
const Event = require('../events/model');
const { isDatabaseReady } = require('../../config/database');
const demoStore = require('../../utils/demoStore');

async function ensureRegistrationEvent(eventId) {
  const event = isDatabaseReady()
    ? await Event.findById(eventId).lean()
    : await demoStore.findEventById(eventId);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  if (event.accessMode !== 'registration_required') {
    const error = new Error('Participant data is available only for registration-required events');
    error.statusCode = 400;
    throw error;
  }

  return event;
}

async function listParticipantsForEvent(eventId) {
  await ensureRegistrationEvent(eventId);

  return isDatabaseReady()
    ? Participant.find({ eventId }).sort({ registeredAt: -1 }).lean()
    : demoStore.listParticipantsForEvent(eventId);
}

async function exportParticipantsForEvent(eventId) {
  const event = await ensureRegistrationEvent(eventId);
  const participants = isDatabaseReady()
    ? await Participant.find({ eventId }).sort({ registeredAt: -1 }).lean()
    : await demoStore.listParticipantsForEvent(eventId);

  const parser = new Parser({
    fields: [
      { label: 'Name', value: 'name' },
      { label: 'Email', value: 'email' },
      { label: 'Mobile Number', value: 'mobileNumber' },
      { label: 'Registered At', value: 'registeredAt' },
      { label: 'Source', value: 'source' },
    ],
  });

  return {
    csv: parser.parse(participants),
    fileName: `${event.eventName.replace(/[^a-zA-Z0-9-_]/g, '-')}-participants.csv`,
  };
}

module.exports = {
  listParticipantsForEvent,
  exportParticipantsForEvent,
};
