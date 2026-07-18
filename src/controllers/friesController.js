const path = require('path');
const fs = require('fs');
const asyncHandler = require('../middleware/asyncHandler');
const FriesLog = require('../models/FriesLog');
const { uploadDir } = require('../middleware/upload');

const toImageUrl = (filename) => `/uploads/fries/${filename}`;

const deleteLocalImage = (imageUrl) => {
  if (!imageUrl) return;

  const filename = path.basename(imageUrl);
  const filePath = path.join(uploadDir, filename);

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const createFriesLog = asyncHandler(async (req, res) => {
  if (!req.file) {
    const error = new Error('Fries image is required');
    error.statusCode = 400;
    throw error;
  }

  const {
    spotName,
    area,
    friesType,
    spiceLevel,
    crispiness,
    rating,
    pricePkr,
    sauce,
    notes,
  } = req.body;

  const friesLog = await FriesLog.create({
    user: req.user._id,
    spotName,
    area,
    friesType,
    spiceLevel,
    crispiness,
    rating: rating !== undefined ? Number(rating) : undefined,
    pricePkr: pricePkr !== undefined && pricePkr !== '' ? Number(pricePkr) : undefined,
    sauce,
    notes,
    imageUrl: toImageUrl(req.file.filename),
  });

  const populated = await friesLog.populate('user', 'username');

  res.status(201).json(populated);
});

const getMyFriesLogs = asyncHandler(async (req, res) => {
  const logs = await FriesLog.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate('user', 'username');

  res.json(logs);
});

const getFriesLogById = asyncHandler(async (req, res) => {
  const friesLog = await FriesLog.findById(req.params.id).populate('user', 'username');

  if (!friesLog) {
    const error = new Error('Fries log not found');
    error.statusCode = 404;
    throw error;
  }

  res.json(friesLog);
});

const updateFriesLog = asyncHandler(async (req, res) => {
  const friesLog = await FriesLog.findById(req.params.id);

  if (!friesLog) {
    const error = new Error('Fries log not found');
    error.statusCode = 404;
    throw error;
  }

  if (friesLog.user.toString() !== req.user._id.toString()) {
    const error = new Error('Not authorized to update this fries log');
    error.statusCode = 403;
    throw error;
  }

  const fields = [
    'spotName',
    'area',
    'friesType',
    'spiceLevel',
    'crispiness',
    'sauce',
    'notes',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      friesLog[field] = req.body[field];
    }
  });

  if (req.body.rating !== undefined && req.body.rating !== '') {
    friesLog.rating = Number(req.body.rating);
  }

  if (req.body.pricePkr !== undefined) {
    friesLog.pricePkr =
      req.body.pricePkr === '' ? undefined : Number(req.body.pricePkr);
  }

  if (req.file) {
    deleteLocalImage(friesLog.imageUrl);
    friesLog.imageUrl = toImageUrl(req.file.filename);
  }

  await friesLog.save();

  const populated = await friesLog.populate('user', 'username');
  res.json(populated);
});

const deleteFriesLog = asyncHandler(async (req, res) => {
  const friesLog = await FriesLog.findById(req.params.id);

  if (!friesLog) {
    const error = new Error('Fries log not found');
    error.statusCode = 404;
    throw error;
  }

  if (friesLog.user.toString() !== req.user._id.toString()) {
    const error = new Error('Not authorized to delete this fries log');
    error.statusCode = 403;
    throw error;
  }

  deleteLocalImage(friesLog.imageUrl);
  await friesLog.deleteOne();

  res.json({ message: 'Fries log deleted' });
});

module.exports = {
  createFriesLog,
  getMyFriesLogs,
  getFriesLogById,
  updateFriesLog,
  deleteFriesLog,
};
