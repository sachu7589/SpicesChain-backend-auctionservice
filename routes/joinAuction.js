const express = require('express');
const router = express.Router();
const JoinAuction = require('../models/JoinAuction');

// Create new join auction entry
router.post('/create', async (req, res) => {
  try {
    const { farmerId, inventoryId, auctionId } = req.body;

    // Validation
    if (!farmerId || !inventoryId || !auctionId) {
      return res.status(400).json({ error: 'farmerId, inventoryId, and auctionId are required' });
    }

    // Create join auction document
    const joinAuction = new JoinAuction({
      farmerId,
      inventoryId,
      auctionId
    });

    await joinAuction.save();

    res.status(201).json({
      message: 'Successfully joined auction',
      data: joinAuction
    });

  } catch (error) {
    console.error('Error joining auction:', error);
    res.status(500).json({ error: 'Failed to join auction' });
  }
});

// Get all join auction entries
router.get('/', async (req, res) => {
  try {
    const joinAuctions = await JoinAuction.find()
      .sort({ joinedAt: -1 });
    res.json(joinAuctions);
  } catch (error) {
    console.error('Error fetching join auctions:', error);
    res.status(500).json({ error: 'Failed to fetch join auctions' });
  }
});

// Get join auction entries by auction ID
router.get('/auction/:auctionId', async (req, res) => {
  try {
    const joinAuctions = await JoinAuction.find({ auctionId: req.params.auctionId })
      .sort({ joinedAt: -1 });
    res.json(joinAuctions);
  } catch (error) {
    console.error('Error fetching join auctions by auction ID:', error);
    res.status(500).json({ error: 'Failed to fetch join auctions' });
  }
});

// Get join auction entries by farmer ID
router.get('/farmer/:farmerId', async (req, res) => {
  try {
    const joinAuctions = await JoinAuction.find({ farmerId: req.params.farmerId })
      .sort({ joinedAt: -1 });
    res.json(joinAuctions);
  } catch (error) {
    console.error('Error fetching join auctions by farmer ID:', error);
    res.status(500).json({ error: 'Failed to fetch join auctions' });
  }
});

// Get join auction entries by inventory ID
router.get('/inventory/:inventoryId', async (req, res) => {
  try {
    const joinAuctions = await JoinAuction.find({ inventoryId: req.params.inventoryId })
      .sort({ joinedAt: -1 });
    res.json(joinAuctions);
  } catch (error) {
    console.error('Error fetching join auctions by inventory ID:', error);
    res.status(500).json({ error: 'Failed to fetch join auctions' });
  }
});

// Update status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const joinAuctionId = req.params.id;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const updatedJoinAuction = await JoinAuction.findByIdAndUpdate(
      joinAuctionId,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedJoinAuction) {
      return res.status(404).json({ error: 'Join auction entry not found' });
    }

    res.json({
      message: 'Status updated successfully',
      data: updatedJoinAuction
    });

  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

module.exports = router;

