import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { placeBid } from '../redux/slices/bidSlice';
import { placeBidSocket } from '../services/socket';
import toast from 'react-hot-toast';

const BidPanel = ({ auction }) => {
  const [bidAmount, setBidAmount] = useState('');
  const [quickBidHover, setQuickBidHover] = useState(null);
  const dispatch = useDispatch();
  const { user, isAuthenticated, token } = useSelector((s) => s.auth);
  const { placingBid } = useSelector((s) => s.bids);

  const minBid = (auction.currentPrice || 0) + Math.max(1, (auction.currentPrice || 0) * 0.01);
  const isEnded = auction.status === 'ended' || new Date(auction.endTime) < new Date();
  const isSeller = user?._id === auction.seller?._id;
  const isHighestBidder = user?._id === auction.highestBidder?._id;

  const quickBids = [
    minBid,
    minBid + (minBid - (auction.currentPrice || 0)) * 2,
    minBid + (minBid - (auction.currentPrice || 0)) * 5,
  ].map((v) => Math.ceil(v));

  useEffect(() => {
    setBidAmount(Math.ceil(minBid).toString());
  }, [auction.currentPrice]);

  const handlePlaceBid = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to place a bid');
      return;
    }

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= auction.currentPrice) {
      toast.error(`Bid must be greater than $${auction.currentPrice?.toFixed(2)}`);
      return;
    }

    // Use socket for real-time bid
    placeBidSocket({
      auctionId: auction._id,
      userId: user._id,
      amount,
      token,
    });
  };

  if (isEnded) {
    return (
      <div className="glass rounded-2xl p-6 text-center">
        <div className="text-4xl mb-3">🏁</div>
        <h3 className="text-xl font-semibold text-white mb-2">Auction Ended</h3>
        {auction.winner ? (
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className="text-gold-400">🏆 Won by</span>
            <img src={auction.winner?.avatar} alt="" className="w-6 h-6 rounded-full" />
            <span className="text-white font-medium">{auction.winner?.name}</span>
          </div>
        ) : (
          <p className="text-white/50">No bids were placed</p>
        )}
        <p className="text-2xl font-bold price-tag mt-3">
          Final: ${auction.currentPrice?.toFixed(2)}
        </p>
      </div>
    );
  }

  if (isSeller) {
    return (
      <div className="glass rounded-2xl p-6 text-center">
        <p className="text-white/60">You are the seller of this auction</p>
        <p className="text-sm text-white/40 mt-1">You cannot bid on your own item</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/5">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-white">Place Your Bid</h3>
          {isHighestBidder && (
            <span className="badge bg-green-500/20 text-green-400 border border-green-500/30 text-xs">
              🥇 You're winning!
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-4">
        {/* Current price */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-white/50">Current price</span>
          <span className="price-tag text-2xl">${auction.currentPrice?.toFixed(2)}</span>
        </div>

        {/* Quick bid buttons */}
        <div>
          <p className="text-xs text-white/40 mb-2">Quick bid</p>
          <div className="grid grid-cols-3 gap-2">
            {quickBids.map((amount, i) => (
              <button
                key={i}
                onClick={() => setBidAmount(amount.toString())}
                onMouseEnter={() => setQuickBidHover(i)}
                onMouseLeave={() => setQuickBidHover(null)}
                className={`py-2 px-3 rounded-xl text-sm font-mono font-medium transition-all duration-200 ${
                  bidAmount === amount.toString() || quickBidHover === i
                    ? 'glass-gold text-gold-400 border border-gold-500/30'
                    : 'glass text-white/60 hover:text-white'
                }`}
              >
                ${amount}
              </button>
            ))}
          </div>
        </div>

        {/* Custom bid input */}
        <div>
          <p className="text-xs text-white/40 mb-2">Or enter custom amount</p>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-400 font-bold text-lg">$</span>
            <input
              type="number"
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              min={Math.ceil(minBid)}
              step="1"
              className="input-field pl-8 font-mono text-lg"
              placeholder={`Min: $${Math.ceil(minBid)}`}
            />
          </div>
          <p className="text-xs text-white/30 mt-1">Minimum bid: ${Math.ceil(minBid)}</p>
        </div>

        {/* Submit button */}
        {isAuthenticated ? (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handlePlaceBid}
            disabled={placingBid || !bidAmount}
            className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base"
          >
            {placingBid ? (
              <>
                <div className="w-5 h-5 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
                Placing Bid...
              </>
            ) : (
              <>
                🔨 Place Bid — ${parseFloat(bidAmount || 0).toFixed(2)}
              </>
            )}
          </motion.button>
        ) : (
          <a href="/login" className="btn-primary w-full text-center block py-4 text-base">
            Sign In to Bid
          </a>
        )}

        {/* Buyer protection note */}
        <p className="text-xs text-white/30 text-center">
          🛡️ Buyer protection on all transactions
        </p>
      </div>
    </div>
  );
};

export default BidPanel;
