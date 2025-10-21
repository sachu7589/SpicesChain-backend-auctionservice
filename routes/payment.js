const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');

// Create new payment
router.post('/create', async (req, res) => {
  try {
    const { buyerId, auctionId, farmerId, inventoryId, amount } = req.body;

    // Validation
    if (!buyerId || !auctionId || !farmerId || !inventoryId || amount === undefined) {
      return res.status(400).json({ error: 'buyerId, auctionId, farmerId, inventoryId, and amount are required' });
    }

    if (amount < 0) {
      return res.status(400).json({ error: 'Amount must be greater than or equal to 0' });
    }

    // Create payment document
    const payment = new Payment({
      buyerId,
      auctionId,
      farmerId,
      inventoryId,
      amount
    });

    await payment.save();

    res.status(201).json({
      message: 'Payment recorded successfully',
      data: payment
    });

  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({ error: 'Failed to record payment' });
  }
});

// Get all payments
router.get('/', async (req, res) => {
  try {
    const payments = await Payment.find()
      .sort({ paymentDate: -1 });
    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

// Get payments by farmer ID
router.get('/farmer/:farmerId', async (req, res) => {
  try {
    const payments = await Payment.find({ farmerId: req.params.farmerId })
      .sort({ paymentDate: -1 });
    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments by farmer ID:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

// Get payments by auction ID
router.get('/auction/:auctionId', async (req, res) => {
  try {
    const payments = await Payment.find({ auctionId: req.params.auctionId })
      .sort({ paymentDate: -1 });
    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments by auction ID:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

// Get payments by inventory ID
router.get('/inventory/:inventoryId', async (req, res) => {
  try {
    const payments = await Payment.find({ inventoryId: req.params.inventoryId })
      .sort({ paymentDate: -1 });
    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments by inventory ID:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

// Get payments by buyer ID
router.get('/buyer/:buyerId', async (req, res) => {
  try {
    const payments = await Payment.find({ buyerId: req.params.buyerId })
      .sort({ paymentDate: -1 });
    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments by buyer ID:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

module.exports = router;

