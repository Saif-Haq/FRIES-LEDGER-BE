const asyncHandler = require('../middleware/asyncHandler');
const FriesLog = require('../models/FriesLog');

const getTimeline = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    FriesLog.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username'),
    FriesLog.countDocuments(),
  ]);

  res.json({
    data: logs,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  });
});

module.exports = { getTimeline };
