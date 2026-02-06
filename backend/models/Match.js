const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  locationCoords: {
    lat: {
      type: Number,
      required: true,
    },
    lng: {
      type: Number,
      required: true,
    },
  },
  teamNames: {
    type: [String],
    default: ['Takım 1', 'Takım 2'],
  },
  format: {
    type: String,
    required: true,
    enum: ['5v5', '7v7', '11v11'],
    default: '5v5',
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled',
  },
  result: {
    team1Score: { type: Number, default: null },
    team2Score: { type: Number, default: null },
    scorers: [{
      playerName: String,
      playerSurname: String,
      team: Number,
      minute: Number,
    }],
    completedAt: Date,
  },
  qrCode: {
    type: String, // QR code data or URL
  },
  weather: {
    condition: String,
    temperature: Number,
    updatedAt: Date,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Login kontrolü kaldırıldı, opsiyonel yapıldı
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Match', matchSchema);
