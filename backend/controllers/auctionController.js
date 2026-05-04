const Auction = require('../models/Auction');
const Bid = require('../models/Bid');
const User = require('../models/User');

// @desc Get all auctions
// @route GET /api/auctions
// @access Public
const getAuctions = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      status = 'active',
      search,
      sort = '-createdAt',
      minPrice,
      maxPrice,
    } = req.query;

    const query = {};
    if (status) query.status = status;
    if (category && category !== 'All') query.category = category;
    if (minPrice || maxPrice) {
      query.currentPrice = {};
      if (minPrice) query.currentPrice.$gte = Number(minPrice);
      if (maxPrice) query.currentPrice.$lte = Number(maxPrice);
    }
    if (search) {
      query.$text = { $search: search };
    }

    const total = await Auction.countDocuments(query);
    const auctions = await Auction.find(query)
      .populate('seller', 'name avatar')
      .populate('highestBidder', 'name avatar')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      count: auctions.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: Number(page),
      auctions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single auction
// @route GET /api/auctions/:id
// @access Public
const getAuction = async (req, res, next) => {
  try {
    const auction = await Auction.findById(req.params.id)
      .populate('seller', 'name avatar email bio createdAt')
      .populate('highestBidder', 'name avatar')
      .populate('winner', 'name avatar')
      .populate({
        path: 'bids',
        populate: { path: 'bidder', select: 'name avatar' },
        options: { sort: { createdAt: -1 }, limit: 20 },
      });

    if (!auction) {
      return res.status(404).json({ success: false, message: 'Auction not found' });
    }

    // Increment views
    await Auction.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    res.json({ success: true, auction });
  } catch (error) {
    next(error);
  }
};

// @desc Create auction
// @route POST /api/auctions
// @access Private
const createAuction = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      startingPrice,
      reservePrice,
      buyNowPrice,
      endTime,
      condition,
      location,
      shipping,
      tags,
      images,
    } = req.body;

    // Validate end time
    const end = new Date(endTime);
    if (end <= new Date()) {
      return res.status(400).json({ success: false, message: 'End time must be in the future' });
    }

    const auctionData = {
      title,
      description,
      category,
      startingPrice: Number(startingPrice),
      currentPrice: Number(startingPrice),
      endTime: end,
      seller: req.user._id,
      condition: condition || 'Good',
      location: location || '',
      shipping: shipping || 'Buyer pays shipping',
    };

    if (reservePrice) auctionData.reservePrice = Number(reservePrice);
    if (buyNowPrice) auctionData.buyNowPrice = Number(buyNowPrice);
    if (tags) auctionData.tags = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim());
    if (images && images.length > 0) auctionData.images = images;

    // Handle uploaded images from Cloudinary
    if (req.files && req.files.length > 0) {
      auctionData.images = req.files.map((file) => ({
        url: file.path,
        publicId: file.filename,
      }));
    }

    if (!auctionData.images || auctionData.images.length === 0) {
      auctionData.images = [
        {
          url: `https://picsum.photos/seed/${Date.now()}/800/600`,
          publicId: '',
        },
      ];
    }

    const auction = await Auction.create(auctionData);
    await auction.populate('seller', 'name avatar');

    // Notify via socket
    req.io.emit('new_auction', { auction });

    res.status(201).json({ success: true, auction });
  } catch (error) {
    next(error);
  }
};

// @desc Update auction
// @route PUT /api/auctions/:id
// @access Private (seller only)
const updateAuction = async (req, res, next) => {
  try {
    const auction = await Auction.findById(req.params.id);
    if (!auction) {
      return res.status(404).json({ success: false, message: 'Auction not found' });
    }

    if (auction.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this auction' });
    }

    if (auction.bids.length > 0) {
      return res.status(400).json({ success: false, message: 'Cannot update auction with existing bids' });
    }

    const allowedUpdates = ['title', 'description', 'category', 'condition', 'location', 'shipping', 'tags'];
    const updates = {};
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const updated = await Auction.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('seller', 'name avatar');

    res.json({ success: true, auction: updated });
  } catch (error) {
    next(error);
  }
};

// @desc Delete auction
// @route DELETE /api/auctions/:id
// @access Private (seller only)
const deleteAuction = async (req, res, next) => {
  try {
    const auction = await Auction.findById(req.params.id);
    if (!auction) {
      return res.status(404).json({ success: false, message: 'Auction not found' });
    }

    if (auction.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (auction.bids.length > 0 && auction.status === 'active') {
      return res.status(400).json({ success: false, message: 'Cannot delete active auction with bids' });
    }

    await Bid.deleteMany({ auction: req.params.id });
    await auction.deleteOne();

    res.json({ success: true, message: 'Auction deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc Get user's auctions
// @route GET /api/auctions/my/listings
// @access Private
const getMyAuctions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { seller: req.user._id };
    if (status) query.status = status;

    const total = await Auction.countDocuments(query);
    const auctions = await Auction.find(query)
      .populate('highestBidder', 'name avatar')
      .populate('winner', 'name avatar')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, auctions, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @desc Get auctions user bid on
// @route GET /api/auctions/my/bids
// @access Private
const getMyBidAuctions = async (req, res, next) => {
  try {
    const bids = await Bid.find({ bidder: req.user._id })
      .populate({
        path: 'auction',
        populate: { path: 'seller', select: 'name avatar' },
      })
      .sort('-createdAt');

    // Deduplicate by auction
    const seen = new Set();
    const uniqueAuctions = bids
      .filter((b) => b.auction && !seen.has(b.auction._id.toString()) && seen.add(b.auction._id.toString()))
      .map((b) => ({
        auction: b.auction,
        myHighestBid: b.amount,
        isWinning: b.auction.highestBidder?.toString() === req.user._id.toString(),
      }));

    res.json({ success: true, auctions: uniqueAuctions });
  } catch (error) {
    next(error);
  }
};

// @desc Watch/unwatch an auction
// @route POST /api/auctions/:id/watch
// @access Private
const toggleWatch = async (req, res, next) => {
  try {
    const auction = await Auction.findById(req.params.id);
    if (!auction) return res.status(404).json({ success: false, message: 'Auction not found' });

    const isWatching = auction.watchers.includes(req.user._id);
    if (isWatching) {
      auction.watchers.pull(req.user._id);
    } else {
      auction.watchers.push(req.user._id);
    }
    await auction.save();

    res.json({ success: true, watching: !isWatching, watchersCount: auction.watchers.length });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAuctions,
  getAuction,
  createAuction,
  updateAuction,
  deleteAuction,
  getMyAuctions,
  getMyBidAuctions,
  toggleWatch,
};
