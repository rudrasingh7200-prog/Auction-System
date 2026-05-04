const Auction = require('../models/Auction');
const Bid = require('../models/Bid');
const User = require('../models/User');

const activeTimers = new Map();

const setupSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Join auction room
    socket.on('join_auction', (auctionId) => {
      socket.join(`auction_${auctionId}`);
      console.log(`Socket ${socket.id} joined auction_${auctionId}`);
    });

    // Leave auction room
    socket.on('leave_auction', (auctionId) => {
      socket.leave(`auction_${auctionId}`);
    });

    // Place bid
    socket.on('place_bid', async (data) => {
      try {
        const { auctionId, userId, amount, token } = data;

        // Verify JWT
        const jwt = require('jsonwebtoken');
        let decoded;
        try {
          decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
          socket.emit('bid_error', { message: 'Authentication required' });
          return;
        }

        if (decoded.id !== userId) {
          socket.emit('bid_error', { message: 'Unauthorized' });
          return;
        }

        const auction = await Auction.findById(auctionId);
        if (!auction) {
          socket.emit('bid_error', { message: 'Auction not found' });
          return;
        }

        if (auction.status !== 'active') {
          socket.emit('bid_error', { message: 'Auction is not active' });
          return;
        }

        if (new Date() > auction.endTime) {
          socket.emit('bid_error', { message: 'Auction has ended' });
          return;
        }

        if (auction.seller.toString() === userId) {
          socket.emit('bid_error', { message: 'You cannot bid on your own auction' });
          return;
        }

        const minimumBid = auction.currentPrice + (auction.currentPrice * 0.01);
        if (amount <= auction.currentPrice) {
          socket.emit('bid_error', {
            message: `Bid must be higher than current price: $${auction.currentPrice.toFixed(2)}`,
          });
          return;
        }

        // Create bid
        const bid = await Bid.create({
          auction: auctionId,
          bidder: userId,
          amount,
        });

        // Update auction
        const previousHighBidder = auction.highestBidder;
        auction.currentPrice = amount;
        auction.highestBidder = userId;
        auction.bids.push(bid._id);
        await auction.save();

        // Populate bid
        const populatedBid = await Bid.findById(bid._id).populate('bidder', 'name avatar');

        // Notify previous highest bidder
        if (previousHighBidder && previousHighBidder.toString() !== userId) {
          io.to(`user_${previousHighBidder}`).emit('outbid', {
            auctionId,
            auctionTitle: auction.title,
            newAmount: amount,
          });
        }

        // Broadcast to auction room
        io.to(`auction_${auctionId}`).emit('bid_update', {
          auctionId,
          currentPrice: amount,
          highestBidder: { _id: userId },
          bid: populatedBid,
          totalBids: auction.bids.length,
        });

        socket.emit('bid_success', { message: 'Bid placed successfully!', amount });
      } catch (error) {
        console.error('Bid error:', error);
        socket.emit('bid_error', { message: 'Failed to place bid' });
      }
    });

    // Join user room for notifications
    socket.on('join_user', (userId) => {
      socket.join(`user_${userId}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  // Schedule auction auto-close checks
  scheduleAuctionChecks(io);
};

const scheduleAuctionChecks = (io) => {
  setInterval(async () => {
    try {
      const expiredAuctions = await Auction.find({
        status: 'active',
        endTime: { $lte: new Date() },
      }).populate('highestBidder', 'name email');

      for (const auction of expiredAuctions) {
        auction.status = 'ended';
        if (auction.highestBidder) {
          auction.winner = auction.highestBidder._id;
        }
        await auction.save();

        // Notify auction room
        io.to(`auction_${auction._id}`).emit('auction_ended', {
          auctionId: auction._id,
          winner: auction.highestBidder,
          finalPrice: auction.currentPrice,
        });

        // Notify winner
        if (auction.winner) {
          io.to(`user_${auction.winner}`).emit('auction_won', {
            auctionId: auction._id,
            auctionTitle: auction.title,
            finalPrice: auction.currentPrice,
          });
        }

        console.log(`✅ Auction ${auction._id} ended. Winner: ${auction.winner || 'None'}`);
      }
    } catch (error) {
      console.error('Auction check error:', error);
    }
  }, 10000); // Check every 10 seconds
};

module.exports = { setupSocketHandlers };
