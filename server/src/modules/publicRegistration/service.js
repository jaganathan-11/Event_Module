const Event = require('../events/model');
const Participant = require('../participants/model');
const { isDatabaseReady } = require('../../config/database');
const demoStore = require('../../utils/demoStore');
const { normalizeEmail, normalizeMobile } = require('../../utils/normalize');
const { buildPublicEventDto } = require('../../utils/eventTransformers');
const { getJson, setJson, getValue, setValue } = require('../../config/redis');

const EVENT_CACHE_TTL = 60 * 5;
const JOIN_ELIGIBILITY_TTL = 60 * 60 * 12;

function getEventCacheKey(slug) {
  return `public-event:${slug}`;
}

function getEligibilityKey(slug, normalizedEmail) {
  return `join-eligibility:${slug}:${normalizedEmail}`;
}

async function findEventBySlug(slug) {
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

  return event;
}

async function getEventBySlug(slug) {
  const cacheKey = getEventCacheKey(slug);
  const cached = await getJson(cacheKey);

  if (cached) {
    return cached;
  }

  const event = await findEventBySlug(slug);
  const payload = buildPublicEventDto(event);
  await setJson(cacheKey, payload, EVENT_CACHE_TTL);
  return payload;
}

async function markJoinEligibility(slug, normalizedEmail) {
  if (!normalizedEmail) {
    return;
  }

  await setValue(getEligibilityKey(slug, normalizedEmail), '1', JOIN_ELIGIBILITY_TTL);
}

async function registerParticipant(slug, payload) {
  const event = await findEventBySlug(slug);

  if (event.accessMode !== 'registration_required') {
    const error = new Error('This event does not require registration');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = normalizeEmail(payload.email);
  const normalizedMobile = normalizeMobile(payload.mobileNumber);

  const existingParticipant = isDatabaseReady()
    ? await Participant.findOne({
        eventId: event._id,
        $or: [{ normalizedEmail }, { normalizedMobile }],
      }).lean()
    : await demoStore.findParticipantByIdentity(event._id, normalizedEmail, normalizedMobile);

  if (existingParticipant) {
    await markJoinEligibility(slug, existingParticipant.normalizedEmail);

    return {
      httpStatus: 200,
      payload: {
        status: 'already_registered',
        message: 'Already Registered',
        participant: existingParticipant,
      },
    };
  }

  let participant;

  try {
    participant = isDatabaseReady()
      ? await Participant.create({
          eventId: event._id,
          name: payload.name,
          email: payload.email,
          mobileNumber: payload.mobileNumber,
          normalizedEmail,
          normalizedMobile,
          source: payload.source === 'qr' ? 'qr' : 'link',
          registeredAt: new Date(),
        })
      : await demoStore.createParticipant({
          eventId: event._id,
          name: payload.name,
          email: payload.email,
          mobileNumber: payload.mobileNumber,
          normalizedEmail,
          normalizedMobile,
          source: payload.source === 'qr' ? 'qr' : 'link',
          registeredAt: new Date().toISOString(),
        });
  } catch (error) {
    if (error.code === 11000) {
      const duplicate = new Error('Participant is already registered for this event');
      duplicate.statusCode = 409;
      throw duplicate;
    }

    throw error;
  }

  await markJoinEligibility(slug, normalizedEmail);

  return {
    httpStatus: 201,
    payload: {
      status: 'registered',
      message: 'Registration completed successfully',
      participant,
    },
  };
}

async function getRegistrationStatus(slug, email) {
  const event = await findEventBySlug(slug);

  if (event.accessMode === 'direct_join') {
    return {
      status: 'direct_join',
      joinEnabled: true,
    };
  }

  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    return {
      status: 'not_registered',
      joinEnabled: false,
    };
  }

  const participant = isDatabaseReady()
    ? await Participant.findOne({
        eventId: event._id,
        normalizedEmail,
      }).lean()
    : await demoStore.findParticipantByEmail(event._id, normalizedEmail);

  if (!participant) {
    return {
      status: 'not_registered',
      joinEnabled: false,
    };
  }

  await markJoinEligibility(slug, normalizedEmail);

  return {
    status: 'already_registered',
    joinEnabled: true,
    participant,
  };
}

async function getJoinLink(slug, email) {
  const event = await findEventBySlug(slug);
  const meetingLink = event.meetingLink || event.eventLink;

  if (event.accessMode === 'direct_join') {
    return {
      eventLink: meetingLink,
    };
  }

  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    const error = new Error('Email is required to verify registration');
    error.statusCode = 400;
    throw error;
  }

  const eligibilityKey = getEligibilityKey(slug, normalizedEmail);
  const cachedEligibility = await getValue(eligibilityKey);

  if (!cachedEligibility) {
    const participant = isDatabaseReady()
      ? await Participant.findOne({
          eventId: event._id,
          normalizedEmail,
        }).lean()
      : await demoStore.findParticipantByEmail(event._id, normalizedEmail);

    if (!participant) {
      const error = new Error('Participant is not registered for this event');
      error.statusCode = 403;
      throw error;
    }

    await markJoinEligibility(slug, normalizedEmail);
  }

  return {
    eventLink: meetingLink,
  };
}

module.exports = {
  getEventBySlug,
  registerParticipant,
  getRegistrationStatus,
  getJoinLink,
};
