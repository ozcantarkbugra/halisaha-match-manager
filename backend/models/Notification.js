const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  matchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
    required: true,
  },
  type: {
    type: String,
    enum: ['reminder', 'match_created', 'match_cancelled', 'result_updated'],
    required: true,
  },
  recipient: {
    name: String,
    surname: String,
    email: String,
    phone: String,
  },
  message: {
    type: String,
    required: true,
  },
  sent: {
    type: Boolean,
    default: false,
  },
  sentAt: {
    type: Date,
  },
  scheduledFor: {
    type: Date, // Bildirimin gönderileceği tarih
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Notification', notificationSchema);
