export function formatDate(value) {
  if (!value) return '-';

  return new Date(value).toLocaleDateString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '-';

  return new Date(value).toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatAccessMode(accessMode) {
  return accessMode === 'registration_required' ? 'Registration Required' : 'Direct Join';
}

export function getImageUrl(path) {
  if (!path) return '';
  if (path.startsWith('http')) return path;

  const apiBase = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  const serverOrigin = apiBase.replace(/\/api$/, '');

  return `${serverOrigin}${path}`;
}
