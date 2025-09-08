const express = require('express');
const router = express.Router();
const Auction = require('../models/Auction');
const blockchain = require('../utils/blockchain');

// Create new auction (Admin only)
router.post('/create', async (req, res) => {
  try {
    const {
      spiceType,
      auctionTitle,
      startDate,
      startTime,
      endDate,
      endTime,
      incrementValue,
      description
    } = req.body;

    // Validation
    if (!spiceType || !auctionTitle || !startDate || !startTime || !endDate || !endTime || !incrementValue || !description) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate dates
    const startDateTime = new Date(`${startDate}T${startTime}`);
    const endDateTime = new Date(`${endDate}T${endTime}`);
    
    if (startDateTime >= endDateTime) {
      return res.status(400).json({ error: 'End date/time must be after start date/time' });
    }

    if (incrementValue <= 0) {
      return res.status(400).json({ error: 'Increment value must be greater than 0' });
    }

    // Create auction data object
    const auctionData = {
      spiceType,
      auctionTitle,
      startDate: startDateTime,
      startTime,
      endDate: endDateTime,
      endTime,
      incrementValue,
      description,
      createdAt: new Date()
    };

    // Add to blockchain
    const blockchainResult = blockchain.addAuctionToBlockchain(auctionData);

    // Create auction document
    const auction = new Auction({
      ...auctionData,
      blockchainHash: blockchainResult.blockHash
    });

    await auction.save();

    res.status(201).json({
      message: 'Auction created successfully',
      auction: {
        id: auction._id,
        spiceType: auction.spiceType,
        auctionTitle: auction.auctionTitle,
        startDate: auction.startDate,
        startTime: auction.startTime,
        endDate: auction.endDate,
        endTime: auction.endTime,
        incrementValue: auction.incrementValue,
        description: auction.description,
        status: auction.status,
        blockchainHash: auction.blockchainHash
      },
      blockchain: {
        transactionId: blockchainResult.transactionId,
        blockHash: blockchainResult.blockHash,
        blockIndex: blockchainResult.blockIndex,
        timestamp: blockchainResult.timestamp
      }
    });

  } catch (error) {
    console.error('Error creating auction:', error);
    res.status(500).json({ error: 'Failed to create auction' });
  }
});

// Get all auctions
router.get('/', async (req, res) => {
  try {
    const auctions = await Auction.find().sort({ createdAt: -1 });
    res.json(auctions);
  } catch (error) {
    console.error('Error fetching auctions:', error);
    res.status(500).json({ error: 'Failed to fetch auctions' });
  }
});

// Get auction by ID
router.get('/:id', async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id);
    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }
    res.json(auction);
  } catch (error) {
    console.error('Error fetching auction:', error);
    res.status(500).json({ error: 'Failed to fetch auction' });
  }
});

// Get blockchain history
router.get('/blockchain/history', (req, res) => {
  try {
    const history = blockchain.getAuctionHistory();
    res.json({
      totalBlocks: blockchain.chain.length,
      totalAuctions: history.length,
      blockchain: blockchain.chain,
      auctionHistory: history
    });
  } catch (error) {
    console.error('Error fetching blockchain history:', error);
    res.status(500).json({ error: 'Failed to fetch blockchain history' });
  }
});

// Verify blockchain integrity
router.get('/blockchain/verify', (req, res) => {
  try {
    const isValid = blockchain.verifyBlockchain();
    res.json({
      isValid,
      totalBlocks: blockchain.chain.length,
      message: isValid ? 'Blockchain is valid' : 'Blockchain is corrupted'
    });
  } catch (error) {
    console.error('Error verifying blockchain:', error);
    res.status(500).json({ error: 'Failed to verify blockchain' });
  }
});

module.exports = router;
