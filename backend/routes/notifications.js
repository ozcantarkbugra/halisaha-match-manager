const express = require('express');
const Notification = require('../models/Notification');
const Match = require('../models/Match');
const Attendance = require('../models/Attendance');
const router = express.Router();

// @route   POST /api/notifications/schedule
// @desc    Schedule notifications for a match
// @access  Private (Admin only)
router.post('/schedule', async (req, res) => {
  try {
    const { matchId, reminderHours } = req.body; // reminderHours: [24, 1] means 24 hours before and 1 hour before

    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const attendances = await Attendance.find({ matchId, status: 'coming' });

    const notifications = [];
    const matchDateTime = new Date(`${match.date.toISOString().split('T')[0]}T${match.time}`);

    for (const hours of reminderHours || [24, 1]) {
      const scheduledFor = new Date(matchDateTime.getTime() - hours * 60 * 60 * 1000);

      for (const attendance of attendances) {
        const notification = await Notification.create({
          matchId,
          type: 'reminder',
          recipient: {
            name: attendance.name,
            surname: attendance.surname,
          },
          message: `${match.location} adresindeki maç ${hours} saat sonra başlayacak!`,
          scheduledFor,
        });
        notifications.push(notification);
      }
    }

    res.json({ message: `${notifications.length} bildirim planlandı`, notifications });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/notifications/match/:matchId
// @desc    Get notifications for a match
// @access  Public
router.get('/match/:matchId', async (req, res) => {
  try {
    const notifications = await Notification.find({ matchId: req.params.matchId })
      .sort({ scheduledFor: 1 });

    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
