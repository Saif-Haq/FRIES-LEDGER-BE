const mongoose = require('mongoose');

const SPICE_LEVELS = ['mild', 'medium', 'hot', 'extra_hot'];
const CRISPINESS = ['soft', 'medium', 'crispy', 'extra_crispy'];

const friesLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    spotName: {
      type: String,
      required: [true, 'Spot name is required'],
      trim: true,
    },
    area: {
      type: String,
      required: [true, 'Area is required'],
      trim: true,
    },
    friesType: {
      type: String,
      required: [true, 'Fries type is required'],
      trim: true,
    },
    spiceLevel: {
      type: String,
      required: [true, 'Spice level is required'],
      enum: {
        values: SPICE_LEVELS,
        message: `Spice level must be one of: ${SPICE_LEVELS.join(', ')}`,
      },
    },
    crispiness: {
      type: String,
      required: [true, 'Crispiness is required'],
      enum: {
        values: CRISPINESS,
        message: `Crispiness must be one of: ${CRISPINESS.join(', ')}`,
      },
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating must be at most 5'],
    },
    pricePkr: {
      type: Number,
      min: [0, 'Price cannot be negative'],
    },
    sauce: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Fries image is required'],
    },
  },
  { timestamps: true }
);

friesLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('FriesLog', friesLogSchema);
module.exports.SPICE_LEVELS = SPICE_LEVELS;
module.exports.CRISPINESS = CRISPINESS;
