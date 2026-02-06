const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  matchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  surname: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ['coming', 'not_coming'],
  },
  position: {
    type: String,
    enum: ['GK', 'DEF', 'MID', 'FWD'],
    default: null,
  },
  team: {
    type: Number,
    enum: [1, 2],
    default: null,
  },
  positionOnField: {
    x: {
      type: Number,
      default: null,
    },
    y: {
      type: Number,
      default: null,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index to prevent duplicate entries for same person in same match
attendanceSchema.index({ matchId: 1, name: 1, surname: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
