import api from './api';

export async function fetchPublicEvent(slug) {
  const response = await api.get(`/public/events/${slug}`);
  return response.data;
}

export async function registerForEvent(slug, payload) {
  const response = await api.post(`/public/events/${slug}/register`, payload);
  return response.data;
}

export async function fetchRegistrationStatus(slug, email) {
  const response = await api.get(`/public/events/${slug}/registration-status`, {
    params: { email },
  });

  return response.data;
}

export async function fetchJoinLink(slug, email) {
  const response = await api.get(`/public/events/${slug}/join`, {
    params: { email },
  });

  return response.data;
}
