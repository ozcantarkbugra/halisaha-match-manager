const express = require('express');
const Match = require('../models/Match');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route   POST /api/matches
// @desc    Create a new match
// @access  Public (Login kontrolü kaldırıldı)
router.post('/', async (req, res) => {
  try {
    const { date, time, location, locationCoords, teamNames, format } = req.body;

    // Validate required fields
    if (!date || !time || !location || !locationCoords || !format) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Validate locationCoords
    if (!locationCoords.lat || !locationCoords.lng) {
      return res.status(400).json({ message: 'Please provide valid coordinates' });
    }

    // Token varsa kullanıcıyı al, yoksa null
    let userId = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const jwt = require('jsonwebtoken');
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this-in-production');
        userId = decoded.id;
      } catch (error) {
        // Token geçersizse devam et, userId null kalır
      }
    }

    // Create match
    const match = await Match.create({
      date,
      time,
      location,
      locationCoords,
      teamNames: teamNames || ['Takım 1', 'Takım 2'],
      format,
      createdBy: userId,
    });

    res.status(201).json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/matches/:matchId
// @desc    Get match by ID
// @access  Public
router.get('/:matchId', async (req, res) => {
  try {
    const match = await Match.findById(req.params.matchId).populate('createdBy', 'username');

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/matches
// @desc    Get all matches
// @access  Public
router.get('/', async (req, res) => {
  try {
    const matches = await Match.find()
      .populate('createdBy', 'username')
      .sort({ date: -1, createdAt: -1 });

    res.json(matches);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/matches/:matchId/result
// @desc    Update match result
// @access  Private (Admin only)
router.put('/:matchId/result', protect, async (req, res) => {
  try {
    const { team1Score, team2Score, scorers } = req.body;
    const match = await Match.findById(req.params.matchId);

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    match.result = {
      team1Score: team1Score || 0,
      team2Score: team2Score || 0,
      scorers: scorers || [],
      completedAt: new Date(),
    };
    match.status = 'completed';

    await match.save();
    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/matches/:matchId/status
// @desc    Update match status
// @access  Private (Admin only)
router.put('/:matchId/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const match = await Match.findById(req.params.matchId);

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    if (!['scheduled', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    match.status = status;
    await match.save();
    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
