const mongoose = require('mongoose');

const joinAuctionSchema = new mongoose.Schema({
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'farmers'
  },
  inventoryId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'inventories'
  },
  auctionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'auctions'
  },
  status: {
    type: String,
    default: 'active'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
joinAuctionSchema.index({ auctionId: 1, farmerId: 1, inventoryId: 1 });

module.exports = mongoose.model('JoinAuction', joinAuctionSchema);

