const Event = require('./model');
const Participant = require('../participants/model');
const { isDatabaseReady } = require('../../config/database');
const { defaultMeetingLink, frontendUrl } = require('../../config/env');
const demoStore = require('../../utils/demoStore');
const { generateSlug } = require('../../utils/slug');
const { generateQR } = require('../../utils/qr');
const { buildAdminEventDto, buildPublicEventDto, buildEventLinks } = require('../../utils/eventTransformers');

function parseBoolean(value) {
  return value === true || value === 'true';
}

function normalizeSpeakerFields({ speakerRequired, speakerName, speakerOrganization, speakerDesignation }) {
  if (!speakerRequired) {
    return {
      speakerName: null,
      speakerOrganization: null,
      speakerDesignation: null,
    };
  }

  return {
    speakerName,
    speakerOrganization,
    speakerDesignation,
  };
}

function normalizeHostName({ hostRole, hostName }) {
  return hostRole === 'ADMIN' || hostRole === 'MENTOR' ? hostName : null;
}

async function createEvent(payload, file) {
  const speakerRequired = parseBoolean(payload.speakerRequired);
  const accessMode = payload.accessMode;
  const meetingLink = payload.meetingLink || payload.eventLink || defaultMeetingLink;
  const publicSlug = generateSlug();
  const registrationSlug = accessMode === 'registration_required' ? generateSlug() : null;
  const imageUrl = file ? `/uploads/${file.filename}` : null;
  const links = buildEventLinks({
    publicSlug,
    registrationSlug,
    accessMode,
    frontendUrl,
  });

  const qrCodeData =
    accessMode === 'registration_required' ? await generateQR(links.registrationUrl) : null;

  const eventData = {
    eventName: payload.eventName,
    description: payload.description,
    speakerRequired,
    ...normalizeSpeakerFields({
      speakerRequired,
      speakerName: payload.speakerName,
      speakerOrganization: payload.speakerOrganization,
      speakerDesignation: payload.speakerDesignation,
    }),
    hostRole: payload.hostRole,
    hostName: normalizeHostName({ hostRole: payload.hostRole, hostName: payload.hostName }),
    audience: payload.audience,
    eventDate: payload.eventDate,
    startTime: payload.startTime,
    duration: Number(payload.duration),
    imageUrl,
    accessMode,
    meetingLink,
    publicSlug,
    registrationSlug,
    qrCodeData,
  };

  const event = isDatabaseReady()
    ? await Event.create(eventData)
    : await demoStore.createEvent(eventData);

  return buildAdminEventDto(typeof event.toObject === 'function' ? event.toObject() : event);
}

async function getEvents() {
  const events = isDatabaseReady()
    ? await Event.find().sort({ createdAt: -1 }).lean()
    : await demoStore.listEvents();

  return Promise.all(
    events.map(async (event) => {
      const participantCount =
        event.accessMode === 'registration_required'
          ? isDatabaseReady()
            ? await Participant.countDocuments({ eventId: event._id })
            : await demoStore.countParticipants(event._id)
          : 0;

      return buildAdminEventDto(event, { participantCount });
    })
  );
}

async function getEventById(id) {
  const event = isDatabaseReady()
    ? await Event.findById(id).lean()
    : await demoStore.findEventById(id);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  const participantCount =
    event.accessMode === 'registration_required'
      ? isDatabaseReady()
        ? await Participant.countDocuments({ eventId: event._id })
        : await demoStore.countParticipants(event._id)
      : 0;

  return buildAdminEventDto(event, { participantCount });
}

async function getPublicEventBySlug(slug) {
  const event = isDatabaseReady()
    ? await Event.findOne({
        $or: [{ registrationSlug: slug }, { publicSlug: slug }],
      }).lean()
    : await demoStore.findEventBySlug(slug);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  return buildPublicEventDto(event);
}

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  getPublicEventBySlug,
};
