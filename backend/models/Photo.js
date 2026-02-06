const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  matchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  uploadedBy: {
    name: String,
    surname: String,
  },
  caption: {
    type: String,
    maxlength: 500,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Photo', photoSchema);
