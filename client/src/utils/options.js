export const HOST_ROLES = [
  { value: 'ADO', label: 'ADO' },
  { value: 'ADMIN', label: 'ADMIN' },
  { value: 'MENTOR', label: 'MENTOR' },
];

export const AUDIENCE_OPTIONS = [
  { value: 'Student', label: 'Student' },
  { value: 'All', label: 'All' },
  { value: 'Mentor', label: 'Mentor' },
  { value: 'Admin', label: 'Admin' },
];

export const ACCESS_MODE_OPTIONS = [
  {
    value: 'direct_join',
    label: 'Direct Join',
    description: 'No registration page. Participants can open the event access page and join immediately.',
  },
  {
    value: 'registration_required',
    label: 'Registration Required',
    description: 'Create a public registration link and QR code before participants can join the meeting.',
  },
];

export const DURATION_OPTIONS = [
  15, 30, 45, 60, 75, 90, 120, 150, 180,
].map((value) => ({
  value: String(value),
  label: `${value} minutes`,
}));

export const START_TIME_OPTIONS = Array.from({ length: 48 }, (_, index) => {
  const hours = String(Math.floor(index / 2)).padStart(2, '0');
  const minutes = index % 2 === 0 ? '00' : '30';
  const value = `${hours}:${minutes}`;

  return {
    value,
    label: new Date(`2000-01-01T${value}:00`).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    }),
  };
});

export const DEFAULT_MEETING_LINK = 'https://meet.google.com/pkn-zptw-yjt?authuser=4';
