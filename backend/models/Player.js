const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  surname: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
  },
  photo: {
    type: String, // URL to photo
  },
  preferredPosition: {
    type: String,
    enum: ['GK', 'DEF', 'MID', 'FWD'],
  },
  stats: {
    matchesPlayed: { type: Number, default: 0 },
    goals: { type: Number, default: 0 },
    assists: { type: Number, default: 0 },
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index for unique player identification
playerSchema.index({ name: 1, surname: 1 }, { unique: true });

module.exports = mongoose.model('Player', playerSchema);
