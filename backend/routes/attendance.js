const express = require('express');
const Attendance = require('../models/Attendance');
const Match = require('../models/Match');
const router = express.Router();

// @route   POST /api/attendance
// @desc    Create or update attendance
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { matchId, name, surname, status, position, team, positionOnField } = req.body;

    // Validate required fields
    if (!matchId || !name || !surname || !status) {
      return res.status(400).json({ message: 'Please provide matchId, name, surname, and status' });
    }

    // Validate status
    if (!['coming', 'not_coming'].includes(status)) {
      return res.status(400).json({ message: 'Status must be "coming" or "not_coming"' });
    }

    // Check if match exists
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    // If status is coming, position and team are required
    if (status === 'coming' && !position) {
      return res.status(400).json({ message: 'Position is required when status is "coming"' });
    }
    if (status === 'coming' && !team) {
      return res.status(400).json({ message: 'Team is required when status is "coming"' });
    }

    // Create or update attendance
    const attendance = await Attendance.findOneAndUpdate(
      { matchId, name, surname },
      {
        matchId,
        name,
        surname,
        status,
        position: status === 'coming' ? position : null,
        team: status === 'coming' ? team : null,
        positionOnField: status === 'coming' && positionOnField ? positionOnField : null,
      },
      { new: true, upsert: true }
    );

    res.json(attendance);
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Attendance already exists for this match' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/attendance/:matchId
// @desc    Get all attendance for a match
// @access  Public
router.get('/:matchId', async (req, res) => {
  try {
    const attendances = await Attendance.find({ matchId: req.params.matchId }).sort({ createdAt: -1 });

    res.json(attendances);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
