const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auction',
      required: true,
    },
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Bid amount is required'],
      min: [0.01, 'Bid amount must be positive'],
    },
    isWinning: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['active', 'outbid', 'won', 'lost'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast queries
bidSchema.index({ auction: 1, amount: -1 });
bidSchema.index({ bidder: 1 });
bidSchema.index({ auction: 1, bidder: 1 });

module.exports = mongoose.model('Bid', bidSchema);
