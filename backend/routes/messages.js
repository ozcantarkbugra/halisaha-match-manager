const express = require('express');
const Message = require('../models/Message');
const Match = require('../models/Match');
const router = express.Router();

// @route   POST /api/messages
// @desc    Send a message
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { matchId, sender, message } = req.body;

    if (!matchId || !sender || !message) {
      return res.status(400).json({ message: 'Please provide matchId, sender, and message' });
    }

    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const newMessage = await Message.create({
      matchId,
      sender: {
        name: sender.name,
        surname: sender.surname,
      },
      message,
    });

    res.status(201).json(newMessage);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/messages/match/:matchId
// @desc    Get messages for a match
// @access  Public
router.get('/match/:matchId', async (req, res) => {
  try {
    const messages = await Message.find({ matchId: req.params.matchId })
      .sort({ createdAt: 1 })
      .limit(100);

    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
