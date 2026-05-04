const User = require('../models/User');
const Auction = require('../models/Auction');
const Bid = require('../models/Bid');

// @desc Get user profile (public)
// @route GET /api/users/:id
// @access Public
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -email');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const auctionsCreated = await Auction.countDocuments({ seller: user._id });
    const auctionsWon = await Auction.countDocuments({ winner: user._id });

    res.json({
      success: true,
      user: {
        ...user.toObject(),
        auctionsCreated,
        auctionsWon,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get dashboard stats for current user
// @route GET /api/users/dashboard
// @access Private
const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      activeAuctions,
      endedAuctions,
      wonAuctions,
      activeBids,
      totalBidsCount,
      recentBids,
    ] = await Promise.all([
      Auction.countDocuments({ seller: userId, status: 'active' }),
      Auction.countDocuments({ seller: userId, status: 'ended' }),
      Auction.countDocuments({ winner: userId }),
      Bid.aggregate([
        { $match: { bidder: userId } },
        { $group: { _id: '$auction' } },
        { $count: 'count' },
      ]),
      Bid.countDocuments({ bidder: userId }),
      Bid.find({ bidder: userId })
        .populate({ path: 'auction', select: 'title currentPrice status endTime images highestBidder' })
        .sort('-createdAt')
        .limit(5),
    ]);

    const myActiveListings = await Auction.find({ seller: userId, status: 'active' })
      .select('title currentPrice endTime bids images')
      .sort('-createdAt')
      .limit(5)
      .lean();

    const wonAuctionsList = await Auction.find({ winner: userId })
      .select('title currentPrice endTime images seller')
      .populate('seller', 'name avatar')
      .sort('-updatedAt')
      .limit(5);

    res.json({
      success: true,
      stats: {
        activeAuctions,
        endedAuctions,
        wonAuctions,
        uniqueAuctionsBidOn: activeBids[0]?.count || 0,
        totalBids: totalBidsCount,
      },
      recentBids,
      myActiveListings,
      wonAuctionsList,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all users (admin)
// @route GET /api/users
// @access Private/Admin
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserProfile, getDashboard, getUsers };
