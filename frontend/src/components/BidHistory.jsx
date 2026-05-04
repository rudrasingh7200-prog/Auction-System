import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

const BidHistory = ({ bids, currentUserId }) => {
  if (!bids || bids.length === 0) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <div className="text-4xl mb-3">🔨</div>
        <p className="text-white/50">No bids yet. Be the first!</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
        <h3 className="font-semibold text-white">Bid History</h3>
        <span className="badge glass text-white/60 text-xs">{bids.length} bids</span>
      </div>

      <div className="divide-y divide-white/5 max-h-80 overflow-y-auto">
        <AnimatePresence initial={false}>
          {bids.map((bid, index) => (
            <motion.div
              key={bid._id}
              initial={{ opacity: 0, x: -20, backgroundColor: 'rgba(251, 191, 36, 0.1)' }}
              animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(0, 0, 0, 0)' }}
              transition={{ duration: 0.4 }}
              className={`flex items-center justify-between px-6 py-3 ${
                index === 0 ? 'bg-gold-500/5' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                {index === 0 && <span className="text-gold-400">🥇</span>}
                <img
                  src={bid.bidder?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${bid.bidder?.name}`}
                  alt={bid.bidder?.name}
                  className="w-8 h-8 rounded-full object-cover bg-obsidian-800"
                />
                <div>
                  <p className={`text-sm font-medium ${
                    bid.bidder?._id === currentUserId ? 'text-gold-400' : 'text-white'
                  }`}>
                    {bid.bidder?._id === currentUserId ? 'You' : bid.bidder?.name || 'Anonymous'}
                  </p>
                  <p className="text-xs text-white/40">
                    {bid.createdAt ? formatDistanceToNow(new Date(bid.createdAt), { addSuffix: true }) : 'just now'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-mono font-bold ${index === 0 ? 'text-gold-400' : 'text-white/80'}`}>
                  ${bid.amount?.toFixed(2)}
                </p>
                {index === 0 && <p className="text-xs text-green-400">Highest</p>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default BidHistory;
