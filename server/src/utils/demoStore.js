const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const dataDirectory = path.join(process.cwd(), 'data');
const storeFilePath = path.join(dataDirectory, 'demo-store.json');

async function ensureStore() {
  await fs.mkdir(dataDirectory, { recursive: true });

  try {
    await fs.access(storeFilePath);
  } catch (_error) {
    await fs.writeFile(
      storeFilePath,
      JSON.stringify({ events: [], participants: [] }, null, 2),
      'utf8'
    );
  }
}

async function readStore() {
  await ensureStore();
  const content = await fs.readFile(storeFilePath, 'utf8');
  return JSON.parse(content);
}

async function writeStore(store) {
  await ensureStore();
  await fs.writeFile(storeFilePath, JSON.stringify(store, null, 2), 'utf8');
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function sortByDateDesc(items, field = 'createdAt') {
  return [...items].sort((left, right) => new Date(right[field]) - new Date(left[field]));
}

async function createEvent(eventData) {
  const store = await readStore();
  const timestamp = new Date().toISOString();
  const event = {
    _id: crypto.randomUUID(),
    ...eventData,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  store.events.push(event);
  await writeStore(store);
  return clone(event);
}

async function listEvents() {
  const store = await readStore();
  return sortByDateDesc(store.events);
}

async function findEventById(eventId) {
  const store = await readStore();
  return clone(store.events.find((event) => event._id === eventId) || null);
}

async function findEventBySlug(slug) {
  const store = await readStore();
  return clone(
    store.events.find(
      (event) => event.registrationSlug === slug || event.publicSlug === slug
    ) || null
  );
}

async function countParticipants(eventId) {
  const store = await readStore();
  return store.participants.filter((participant) => participant.eventId === eventId).length;
}

async function listParticipantsForEvent(eventId) {
  const store = await readStore();
  return sortByDateDesc(
    store.participants.filter((participant) => participant.eventId === eventId),
    'registeredAt'
  );
}

async function findParticipantByIdentity(eventId, normalizedEmail, normalizedMobile) {
  const store = await readStore();
  return clone(
    store.participants.find(
      (participant) =>
        participant.eventId === eventId &&
        (participant.normalizedEmail === normalizedEmail ||
          participant.normalizedMobile === normalizedMobile)
    ) || null
  );
}

async function findParticipantByEmail(eventId, normalizedEmail) {
  const store = await readStore();
  return clone(
    store.participants.find(
      (participant) =>
        participant.eventId === eventId && participant.normalizedEmail === normalizedEmail
    ) || null
  );
}

async function createParticipant(participantData) {
  const store = await readStore();
  const duplicate = store.participants.find(
    (participant) =>
      participant.eventId === participantData.eventId &&
      (participant.normalizedEmail === participantData.normalizedEmail ||
        participant.normalizedMobile === participantData.normalizedMobile)
  );

  if (duplicate) {
    const error = new Error('Participant is already registered for this event');
    error.code = 11000;
    throw error;
  }

  const timestamp = new Date().toISOString();
  const participant = {
    _id: crypto.randomUUID(),
    ...participantData,
    registeredAt: participantData.registeredAt || timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  store.participants.push(participant);
  await writeStore(store);
  return clone(participant);
}

module.exports = {
  createEvent,
  listEvents,
  findEventById,
  findEventBySlug,
  countParticipants,
  listParticipantsForEvent,
  findParticipantByIdentity,
  findParticipantByEmail,
  createParticipant,
};
