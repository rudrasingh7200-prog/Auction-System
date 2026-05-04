import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { formatDistanceToNow, isPast } from 'date-fns';

const CountdownBadge = ({ endTime }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [urgent, setUrgent] = useState(false);

  useEffect(() => {
    const update = () => {
      const end = new Date(endTime);
      const now = new Date();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft('Ended');
        return;
      }

      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      setUrgent(diff < 3600000); // Last hour

      if (h > 0) setTimeLeft(`${h}h ${m}m`);
      else if (m > 0) setTimeLeft(`${m}m ${s}s`);
      else setTimeLeft(`${s}s`);
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  return (
    <span
      className={`badge text-xs px-2 py-1 font-mono ${
        timeLeft === 'Ended'
          ? 'bg-gray-500/20 text-gray-400'
          : urgent
          ? 'bg-red-500/20 text-red-400 border border-red-500/30 countdown-urgent'
          : 'bg-green-500/10 text-green-400 border border-green-500/20'
      }`}
    >
      ⏱ {timeLeft}
    </span>
  );
};

const AuctionCard = ({ auction, index = 0 }) => {
  const imageUrl = auction.images?.[0]?.url || `https://picsum.photos/seed/${auction._id}/400/300`;
  const isEnded = auction.status === 'ended' || isPast(new Date(auction.endTime));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="card group cursor-pointer"
    >
      <Link to={`/auctions/${auction._id}`}>
        {/* Image */}
        <div className="relative overflow-hidden aspect-[4/3]">
          <img
            src={imageUrl}
            alt={auction.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => { e.target.src = `https://picsum.photos/seed/${auction._id || 'default'}/400/300`; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/80 via-transparent to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="badge bg-obsidian-950/80 text-white/80 text-xs px-2 py-1 backdrop-blur-sm">
              {auction.category}
            </span>
            {auction.condition && (
              <span className="badge bg-obsidian-950/80 text-white/60 text-xs px-2 py-1 backdrop-blur-sm">
                {auction.condition}
              </span>
            )}
          </div>

          <div className="absolute top-3 right-3">
            {isEnded ? (
              <span className="badge bg-gray-500/80 text-gray-300 text-xs px-2 py-1 backdrop-blur-sm">Ended</span>
            ) : (
              <CountdownBadge endTime={auction.endTime} />
            )}
          </div>

          {/* Bid count */}
          <div className="absolute bottom-3 right-3">
            <span className="badge glass text-white/70 text-xs px-2 py-1">
              🔨 {auction.bids?.length || 0} bids
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-white group-hover:text-gold-400 transition-colors line-clamp-2 mb-1">
            {auction.title}
          </h3>

          <div className="flex items-center gap-2 mb-3">
            {auction.seller?.avatar && (
              <img
                src={auction.seller.avatar}
                alt={auction.seller.name}
                className="w-5 h-5 rounded-full object-cover"
              />
            )}
            <span className="text-xs text-white/40 truncate">{auction.seller?.name || 'Anonymous'}</span>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-white/40 mb-0.5">Current bid</p>
              <p className="price-tag text-lg">${auction.currentPrice?.toFixed(2)}</p>
            </div>

            {auction.highestBidder && !isEnded && (
              <div className="text-right">
                <p className="text-xs text-white/40">Leading</p>
                <p className="text-xs text-gold-400 font-medium truncate max-w-24">
                  {auction.highestBidder?.name || 'Someone'}
                </p>
              </div>
            )}

            {isEnded && auction.winner && (
              <div className="text-right">
                <p className="text-xs text-white/40">Won by</p>
                <p className="text-xs text-gold-400 font-medium">🏆 {auction.winner?.name || 'Winner'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom accent line */}
        <div className="h-0.5 bg-gradient-to-r from-transparent via-gold-500/0 to-transparent group-hover:via-gold-500/40 transition-all duration-500" />
      </Link>
    </motion.div>
  );
};

export default AuctionCard;
