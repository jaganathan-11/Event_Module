function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

function normalizeMobile(mobile = '') {
  return String(mobile).replace(/\D/g, '');
}

module.exports = { normalizeEmail, normalizeMobile };
