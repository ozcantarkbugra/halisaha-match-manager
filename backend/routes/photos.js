const express = require('express');
const Photo = require('../models/Photo');
const Match = require('../models/Match');
const router = express.Router();

// @route   POST /api/photos
// @desc    Upload a photo (URL)
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { matchId, url, uploadedBy, caption } = req.body;

    if (!matchId || !url) {
      return res.status(400).json({ message: 'Please provide matchId and url' });
    }

    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const photo = await Photo.create({
      matchId,
      url,
      uploadedBy: uploadedBy || {},
      caption,
    });

    res.status(201).json(photo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/photos/match/:matchId
// @desc    Get photos for a match
// @access  Public
router.get('/match/:matchId', async (req, res) => {
  try {
    const photos = await Photo.find({ matchId: req.params.matchId })
      .sort({ createdAt: -1 });

    res.json(photos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
