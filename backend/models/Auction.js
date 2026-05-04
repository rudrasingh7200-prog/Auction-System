const mongoose = require('mongoose');

const auctionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Electronics', 'Art', 'Jewelry', 'Collectibles', 'Fashion', 'Vehicles', 'Real Estate', 'Other'],
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String },
      },
    ],
    startingPrice: {
      type: Number,
      required: [true, 'Starting price is required'],
      min: [0.01, 'Starting price must be at least $0.01'],
    },
    currentPrice: {
      type: Number,
      required: true,
    },
    reservePrice: {
      type: Number,
      default: null,
    },
    buyNowPrice: {
      type: Number,
      default: null,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    highestBidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    bids: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bid',
      },
    ],
    startTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endTime: {
      type: Date,
      required: [true, 'End time is required'],
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'ended', 'cancelled'],
      default: 'active',
    },
    condition: {
      type: String,
      enum: ['New', 'Like New', 'Good', 'Fair', 'Poor'],
      default: 'Good',
    },
    location: {
      type: String,
      default: '',
    },
    shipping: {
      type: String,
      default: 'Buyer pays shipping',
    },
    views: {
      type: Number,
      default: 0,
    },
    watchers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    tags: [String],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: time remaining
auctionSchema.virtual('timeRemaining').get(function () {
  const now = new Date();
  const end = new Date(this.endTime);
  const diff = end - now;
  if (diff <= 0) return 0;
  return diff;
});

// Virtual: total bids count
auctionSchema.virtual('totalBids').get(function () {
  return this.bids ? this.bids.length : 0;
});

// Indexes
auctionSchema.index({ status: 1, endTime: 1 });
auctionSchema.index({ seller: 1 });
auctionSchema.index({ category: 1 });
auctionSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Auction', auctionSchema);
