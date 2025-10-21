const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'buyers'
  },
  auctionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'auctions'
  },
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
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentDate: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
paymentSchema.index({ auctionId: 1, buyerId: 1 });

module.exports = mongoose.model('Payment', paymentSchema);

