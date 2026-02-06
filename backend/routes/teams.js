const express = require('express');
const Team = require('../models/Team');
const Player = require('../models/Player');
const router = express.Router();

// @route   GET /api/teams
// @desc    Get all teams
// @access  Public
router.get('/', async (req, res) => {
  try {
    const teams = await Team.find().populate('players captain').sort({ name: 1 });
    res.json(teams);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/teams/:id
// @desc    Get team by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('players captain');
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    res.json(team);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/teams
// @desc    Create team
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { name, color, playerIds } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Team name is required' });
    }

    const team = await Team.create({
      name,
      color: color || '#1e40af',
      players: playerIds || [],
    });

    res.status(201).json(team);
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Team name already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/teams/:id/players
// @desc    Add/remove players from team
// @access  Public
router.put('/:id/players', async (req, res) => {
  try {
    const { playerId, action } = req.body; // action: 'add' or 'remove'
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    if (action === 'add') {
      if (!team.players.includes(playerId)) {
        team.players.push(playerId);
      }
    } else if (action === 'remove') {
      team.players = team.players.filter(p => p.toString() !== playerId);
    }

    await team.save();
    const populatedTeam = await Team.findById(req.params.id).populate('players');
    res.json(populatedTeam);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
