const express = require('express');
const Player = require('../models/Player');
const router = express.Router();

// @route   GET /api/players
// @desc    Get all players
// @access  Public
router.get('/', async (req, res) => {
  try {
    const players = await Player.find().sort({ name: 1, surname: 1 });
    res.json(players);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/players/:id
// @desc    Get player by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }
    res.json(player);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/players
// @desc    Create or update player
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { name, surname, email, phone, preferredPosition } = req.body;

    if (!name || !surname) {
      return res.status(400).json({ message: 'Name and surname are required' });
    }

    const player = await Player.findOneAndUpdate(
      { name, surname },
      {
        name,
        surname,
        email,
        phone,
        preferredPosition,
      },
      { new: true, upsert: true }
    );

    res.json(player);
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Player already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/players/:id/stats
// @desc    Update player stats
// @access  Public
router.put('/:id/stats', async (req, res) => {
  try {
    const { goals, assists, win, loss } = req.body;
    const player = await Player.findById(req.params.id);

    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }

    if (goals) player.stats.goals += goals;
    if (assists) player.stats.assists += assists;
    if (win) {
      player.stats.wins += 1;
      player.stats.matchesPlayed += 1;
    }
    if (loss) {
      player.stats.losses += 1;
      player.stats.matchesPlayed += 1;
    }

    await player.save();
    res.json(player);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
