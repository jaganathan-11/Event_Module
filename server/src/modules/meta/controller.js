const asyncHandler = require('../../middlewares/asyncHandler');
const mockHosts = require('../../config/mockHosts');

const getHostsHandler = asyncHandler(async (req, res) => {
  const role = req.query.role || 'ADO';
  const hosts = mockHosts[role] || [];

  res.json({
    role,
    hosts,
  });
});

module.exports = { getHostsHandler };
