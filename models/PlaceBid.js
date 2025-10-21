const mongoose = require('mongoose');

const placeBidSchema = new mongoose.Schema({
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'buyers'
  },
  inventoryId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'inventories'
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'farmers'
  },
  auctionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'auctions'
  },
  currentBidPrice: {
    type: Number,
    required: true,
    min: 0
  },
  bidAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
placeBidSchema.index({ auctionId: 1, buyerId: 1 });
placeBidSchema.index({ auctionId: 1, currentBidPrice: -1 });

module.exports = mongoose.model('PlaceBid', placeBidSchema);

