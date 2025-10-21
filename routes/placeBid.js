const express = require('express');
const router = express.Router();
const PlaceBid = require('../models/PlaceBid');

// Create new bid
router.post('/create', async (req, res) => {
  try {
    const { buyerId, inventoryId, farmerId, auctionId, currentBidPrice } = req.body;

    // Validation
    if (!buyerId || !inventoryId || !farmerId || !auctionId || currentBidPrice === undefined) {
      return res.status(400).json({ error: 'buyerId, inventoryId, farmerId, auctionId, and currentBidPrice are required' });
    }

    if (currentBidPrice < 0) {
      return res.status(400).json({ error: 'currentBidPrice must be greater than or equal to 0' });
    }

    // Create bid document
    const placeBid = new PlaceBid({
      buyerId,
      inventoryId,
      farmerId,
      auctionId,
      currentBidPrice
    });

    await placeBid.save();

    res.status(201).json({
      message: 'Bid placed successfully',
      data: placeBid
    });

  } catch (error) {
    console.error('Error placing bid:', error);
    res.status(500).json({ error: 'Failed to place bid' });
  }
});

// Get all bids
router.get('/', async (req, res) => {
  try {
    const bids = await PlaceBid.find()
      .sort({ bidAt: -1 });
    res.json(bids);
  } catch (error) {
    console.error('Error fetching bids:', error);
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

// Get bids by buyer ID
router.get('/buyer/:buyerId', async (req, res) => {
  try {
    const bids = await PlaceBid.find({ buyerId: req.params.buyerId })
      .sort({ bidAt: -1 });
    res.json(bids);
  } catch (error) {
    console.error('Error fetching bids by buyer ID:', error);
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

// Get bids by farmer ID
router.get('/farmer/:farmerId', async (req, res) => {
  try {
    const bids = await PlaceBid.find({ farmerId: req.params.farmerId })
      .sort({ bidAt: -1 });
    res.json(bids);
  } catch (error) {
    console.error('Error fetching bids by farmer ID:', error);
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

// Get bids by inventory ID
router.get('/inventory/:inventoryId', async (req, res) => {
  try {
    const bids = await PlaceBid.find({ inventoryId: req.params.inventoryId })
      .sort({ bidAt: -1 });
    res.json(bids);
  } catch (error) {
    console.error('Error fetching bids by inventory ID:', error);
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

// Get bids by auction ID
router.get('/auction/:auctionId', async (req, res) => {
  try {
    const bids = await PlaceBid.find({ auctionId: req.params.auctionId })
      .sort({ bidAt: -1 });
    res.json(bids);
  } catch (error) {
    console.error('Error fetching bids by auction ID:', error);
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

module.exports = router;

