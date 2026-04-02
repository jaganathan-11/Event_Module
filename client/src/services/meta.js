import api from './api';

export async function fetchHosts(role) {
  const response = await api.get('/meta/hosts', {
    params: { role },
  });

  return response.data.hosts || [];
}
