const Bid = require('../models/Bid');
const Auction = require('../models/Auction');
const User = require('../models/User');

// @desc Place a bid (REST fallback, primary is socket)
// @route POST /api/bids
// @access Private
const placeBid = async (req, res, next) => {
  try {
    const { auctionId, amount } = req.body;

    if (!auctionId || !amount) {
      return res.status(400).json({ success: false, message: 'Auction ID and amount required' });
    }

    const auction = await Auction.findById(auctionId);
    if (!auction) return res.status(404).json({ success: false, message: 'Auction not found' });

    if (auction.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Auction is not active' });
    }

    if (new Date() > auction.endTime) {
      return res.status(400).json({ success: false, message: 'Auction has ended' });
    }

    if (auction.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot bid on your own auction' });
    }

    if (Number(amount) <= auction.currentPrice) {
      return res.status(400).json({
        success: false,
        message: `Bid must be greater than current price: $${auction.currentPrice.toFixed(2)}`,
      });
    }

    const bid = await Bid.create({
      auction: auctionId,
      bidder: req.user._id,
      amount: Number(amount),
    });

    const previousHighBidder = auction.highestBidder;
    auction.currentPrice = Number(amount);
    auction.highestBidder = req.user._id;
    auction.bids.push(bid._id);
    await auction.save();

    await User.findByIdAndUpdate(req.user._id, { $inc: { totalBids: 1 } });

    const populatedBid = await Bid.findById(bid._id).populate('bidder', 'name avatar');

    // Emit socket event
    req.io.to(`auction_${auctionId}`).emit('bid_update', {
      auctionId,
      currentPrice: Number(amount),
      highestBidder: { _id: req.user._id, name: req.user.name },
      bid: populatedBid,
      totalBids: auction.bids.length,
    });

    if (previousHighBidder && previousHighBidder.toString() !== req.user._id.toString()) {
      req.io.to(`user_${previousHighBidder}`).emit('outbid', {
        auctionId,
        auctionTitle: auction.title,
        newAmount: Number(amount),
      });
    }

    res.status(201).json({ success: true, bid: populatedBid, message: 'Bid placed successfully!' });
  } catch (error) {
    next(error);
  }
};

// @desc Get bids for an auction
// @route GET /api/bids/auction/:auctionId
// @access Public
const getAuctionBids = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const bids = await Bid.find({ auction: req.params.auctionId })
      .populate('bidder', 'name avatar')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Bid.countDocuments({ auction: req.params.auctionId });

    res.json({ success: true, bids, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @desc Get user's bid history
// @route GET /api/bids/my
// @access Private
const getMyBids = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const bids = await Bid.find({ bidder: req.user._id })
      .populate({ path: 'auction', select: 'title currentPrice status endTime images' })
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Bid.countDocuments({ bidder: req.user._id });

    res.json({ success: true, bids, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

module.exports = { placeBid, getAuctionBids, getMyBids };
