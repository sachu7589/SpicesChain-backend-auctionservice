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

// Update auction (Description and Increment Value only)
router.put('/:id/update', async (req, res) => {
  try {
    const { description, incrementValue } = req.body;
    const auctionId = req.params.id;

    // Validation
    if (!description && !incrementValue) {
      return res.status(400).json({ error: 'At least one field (description or incrementValue) is required' });
    }

    if (incrementValue !== undefined && incrementValue <= 0) {
      return res.status(400).json({ error: 'Increment value must be greater than 0' });
    }

    // Find auction
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Check if auction can be updated (only if not ended)
    if (auction.status === 'ended') {
      return res.status(400).json({ error: 'Cannot update ended auction' });
    }

    // Prepare update data
    const updateData = {};
    if (description !== undefined) updateData.description = description;
    if (incrementValue !== undefined) updateData.incrementValue = incrementValue;

    // Create blockchain transaction for update
    const updateTransaction = {
      type: 'auction_update',
      auctionId: auctionId,
      originalHash: auction.blockchainHash,
      updatedFields: updateData,
      timestamp: new Date()
    };

    const blockchainResult = blockchain.addAuctionToBlockchain(updateTransaction);

    // Update auction
    const updatedAuction = await Auction.findByIdAndUpdate(
      auctionId,
      { 
        ...updateData,
        blockchainHash: blockchainResult.blockHash 
      },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Auction updated successfully',
      auction: {
        id: updatedAuction._id,
        spiceType: updatedAuction.spiceType,
        auctionTitle: updatedAuction.auctionTitle,
        description: updatedAuction.description,
        incrementValue: updatedAuction.incrementValue,
        status: updatedAuction.status,
        blockchainHash: updatedAuction.blockchainHash
      },
      blockchain: {
        transactionId: blockchainResult.transactionId,
        blockHash: blockchainResult.blockHash,
        blockIndex: blockchainResult.blockIndex,
        timestamp: blockchainResult.timestamp
      }
    });

  } catch (error) {
    console.error('Error updating auction:', error);
    res.status(500).json({ error: 'Failed to update auction' });
  }
});

// Delete auction
router.delete('/:id', async (req, res) => {
  try {
    const auctionId = req.params.id;

    // Find auction
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Check if auction can be deleted (only if not active or ended)
    if (auction.status === 'active') {
      return res.status(400).json({ error: 'Cannot delete active auction' });
    }

    // Create blockchain transaction for deletion
    const deleteTransaction = {
      type: 'auction_delete',
      auctionId: auctionId,
      originalHash: auction.blockchainHash,
      deletedAuction: {
        spiceType: auction.spiceType,
        auctionTitle: auction.auctionTitle,
        deletedAt: new Date()
      },
      timestamp: new Date()
    };

    const blockchainResult = blockchain.addAuctionToBlockchain(deleteTransaction);

    // Delete auction
    await Auction.findByIdAndDelete(auctionId);

    res.json({
      message: 'Auction deleted successfully',
      deletedAuction: {
        id: auction._id,
        spiceType: auction.spiceType,
        auctionTitle: auction.auctionTitle,
        deletedAt: new Date()
      },
      blockchain: {
        transactionId: blockchainResult.transactionId,
        blockHash: blockchainResult.blockHash,
        blockIndex: blockchainResult.blockIndex,
        timestamp: blockchainResult.timestamp
      }
    });

  } catch (error) {
    console.error('Error deleting auction:', error);
    res.status(500).json({ error: 'Failed to delete auction' });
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
