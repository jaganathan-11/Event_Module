import api from './api';

export async function fetchEvents() {
  const response = await api.get('/events');
  return response.data;
}

export async function createEvent(payload) {
  const response = await api.post('/events', payload);
  return response.data;
}

export async function fetchEventById(id) {
  const response = await api.get(`/events/${id}`);
  return response.data;
}

export async function fetchParticipants(id) {
  const response = await api.get(`/events/${id}/participants`);
  return response.data;
}

export function buildParticipantsExportUrl(id) {
  return `${api.defaults.baseURL}/events/${id}/participants/export`;
}
