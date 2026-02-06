const express = require('express');
const Payment = require('../models/Payment');
const Match = require('../models/Match');
const router = express.Router();

// @route   POST /api/payments
// @desc    Create payment record
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { matchId, amount, payer, paymentMethod } = req.body;

    if (!matchId || !amount || !payer) {
      return res.status(400).json({ message: 'Please provide matchId, amount, and payer' });
    }

    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const payment = await Payment.create({
      matchId,
      amount,
      payer: {
        name: payer.name,
        surname: payer.surname,
      },
      paymentMethod: paymentMethod || 'cash',
    });

    res.status(201).json(payment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/payments/:id/status
// @desc    Update payment status
// @access  Public
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    payment.status = status;
    if (status === 'paid') {
      payment.paidAt = new Date();
    }

    await payment.save();
    res.json(payment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/payments/match/:matchId
// @desc    Get payments for a match
// @access  Public
router.get('/match/:matchId', async (req, res) => {
  try {
    const payments = await Payment.find({ matchId: req.params.matchId })
      .sort({ createdAt: -1 });

    const totalPaid = payments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0);

    res.json({ payments, totalPaid });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
