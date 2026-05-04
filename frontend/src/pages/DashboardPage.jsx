import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { userAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { PageLoader } from '../components/LoadingSpinner';

const StatCard = ({ value, label, icon, color = 'gold' }) => {
  const colors = {
    gold: 'from-gold-400/20 to-gold-600/10 border-gold-500/20',
    green: 'from-green-400/20 to-green-600/10 border-green-500/20',
    blue: 'from-blue-400/20 to-blue-600/10 border-blue-500/20',
    purple: 'from-purple-400/20 to-purple-600/10 border-purple-500/20',
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className={`rounded-2xl p-6 bg-gradient-to-br border ${colors[color]}`}
    >
      <div className="text-3xl mb-3">{icon}</div>
      <div className="font-display text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-white/50 text-sm">{label}</div>
    </motion.div>
  );
};

const AuctionRow = ({ auction, myBid, isWinning }) => {
  const isEnded = auction.status === 'ended' || new Date(auction.endTime) < new Date();
  const imgUrl = auction.images?.[0]?.url || `https://picsum.photos/seed/${auction._id}/80/80`;

  return (
    <Link
      to={`/auctions/${auction._id}`}
      className="flex items-center gap-4 p-4 rounded-xl hover:bg-white/5 transition-all group"
    >
      <img src={imgUrl} alt={auction.title} className="w-14 h-14 rounded-xl object-cover bg-obsidian-800 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-white group-hover:text-gold-400 transition-colors truncate">{auction.title}</p>
        <p className="text-xs text-white/40 mt-0.5">
          {isEnded ? 'Ended ' : 'Ends '}{formatDistanceToNow(new Date(auction.endTime), { addSuffix: true })}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="price-tag text-base">${auction.currentPrice?.toFixed(2)}</p>
        {myBid !== undefined && (
          <p className="text-xs mt-0.5">
            {isWinning
              ? <span className="text-green-400">🥇 Winning</span>
              : <span className="text-red-400">Outbid</span>}
          </p>
        )}
        {auction.bids !== undefined && (
          <p className="text-xs text-white/30">{auction.bids?.length || 0} bids</p>
        )}
      </div>
    </Link>
  );
};

const DashboardPage = () => {
  const { user } = useSelector((s) => s.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    userAPI.getDashboard()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const { stats, recentBids, myActiveListings, wonAuctionsList } = data || {};

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
              alt={user?.name}
              className="w-16 h-16 rounded-2xl object-cover bg-obsidian-800"
            />
            <div>
              <h1 className="font-display text-3xl font-bold text-white">{user?.name}</h1>
              <p className="text-white/40 text-sm">{user?.email}</p>
            </div>
          </div>
          <Link to="/profile" className="btn-ghost text-sm px-4 py-2">Edit Profile</Link>
        </motion.div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <StatCard icon="🔨" value={stats?.totalBids || 0} label="Total Bids" color="blue" />
          <StatCard icon="📦" value={stats?.activeAuctions || 0} label="Active Listings" color="green" />
          <StatCard icon="🏁" value={stats?.endedAuctions || 0} label="Ended Listings" color="purple" />
          <StatCard icon="🏆" value={stats?.wonAuctions || 0} label="Auctions Won" color="gold" />
          <StatCard icon="🎯" value={stats?.uniqueAuctionsBidOn || 0} label="Auctions Bid On" color="blue" />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { to: '/auctions/create', label: 'New Auction', icon: '➕', primary: true },
            { to: '/auctions', label: 'Browse', icon: '🔍' },
            { to: '/auctions?status=active', label: 'My Bids', icon: '🔨' },
            { to: '/profile', label: 'Profile', icon: '👤' },
          ].map(({ to, label, icon, primary }) => (
            <Link
              key={to}
              to={to}
              className={`${primary ? 'btn-primary' : 'btn-ghost'} py-3 text-sm text-center flex flex-col items-center gap-1`}
            >
              <span className="text-xl">{icon}</span>
              {label}
            </Link>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5 mb-6">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'listings', label: `My Listings (${myActiveListings?.length || 0})` },
            { key: 'bids', label: `Recent Bids (${recentBids?.length || 0})` },
            { key: 'won', label: `Won (${wonAuctionsList?.length || 0})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-sm font-medium transition-all border-b-2 ${
                activeTab === tab.key
                  ? 'text-gold-400 border-gold-500'
                  : 'text-white/40 border-transparent hover:text-white/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Recent bids */}
              <div className="glass rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                  <h2 className="font-semibold text-white">Recent Bids</h2>
                  <button onClick={() => setActiveTab('bids')} className="text-xs text-gold-400 hover:text-gold-300">View all</button>
                </div>
                <div className="divide-y divide-white/5">
                  {recentBids?.length > 0 ? recentBids.map((bid) => (
                    <Link
                      key={bid._id}
                      to={`/auctions/${bid.auction?._id}`}
                      className="flex items-center gap-3 px-6 py-3 hover:bg-white/5 transition-all"
                    >
                      <img
                        src={bid.auction?.images?.[0]?.url || `https://picsum.photos/seed/${bid.auction?._id}/40/40`}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{bid.auction?.title || 'Auction'}</p>
                        <p className="text-xs text-white/40">{formatDistanceToNow(new Date(bid.createdAt), { addSuffix: true })}</p>
                      </div>
                      <span className="price-tag text-sm">${bid.amount?.toFixed(2)}</span>
                    </Link>
                  )) : (
                    <div className="px-6 py-10 text-center">
                      <p className="text-white/40 text-sm">No bids yet</p>
                      <Link to="/auctions" className="text-gold-400 text-sm hover:text-gold-300 mt-2 inline-block">Browse auctions →</Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Active listings */}
              <div className="glass rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                  <h2 className="font-semibold text-white">Active Listings</h2>
                  <Link to="/auctions/create" className="text-xs text-gold-400 hover:text-gold-300">+ New</Link>
                </div>
                <div className="divide-y divide-white/5">
                  {myActiveListings?.length > 0 ? myActiveListings.map((auction) => (
                    <AuctionRow key={auction._id} auction={auction} />
                  )) : (
                    <div className="px-6 py-10 text-center">
                      <p className="text-white/40 text-sm">No active listings</p>
                      <Link to="/auctions/create" className="text-gold-400 text-sm hover:text-gold-300 mt-2 inline-block">Create one →</Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'listings' && (
            <div className="glass rounded-2xl overflow-hidden">
              <div className="divide-y divide-white/5">
                {myActiveListings?.length > 0 ? myActiveListings.map((auction) => (
                  <AuctionRow key={auction._id} auction={auction} />
                )) : (
                  <div className="py-20 text-center">
                    <div className="text-5xl mb-4">📦</div>
                    <p className="text-white/50 mb-4">You haven't listed any auctions yet</p>
                    <Link to="/auctions/create" className="btn-primary inline-block">Create Your First Auction</Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'bids' && (
            <div className="glass rounded-2xl overflow-hidden">
              <div className="divide-y divide-white/5">
                {recentBids?.length > 0 ? recentBids.map((bid) => (
                  bid.auction ? (
                    <AuctionRow
                      key={bid._id}
                      auction={bid.auction}
                      myBid={bid.amount}
                      isWinning={bid.auction.highestBidder?.toString() === user?._id}
                    />
                  ) : null
                )) : (
                  <div className="py-20 text-center">
                    <div className="text-5xl mb-4">🔨</div>
                    <p className="text-white/50 mb-4">You haven't placed any bids yet</p>
                    <Link to="/auctions" className="btn-primary inline-block">Browse Auctions</Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'won' && (
            <div className="glass rounded-2xl overflow-hidden">
              <div className="divide-y divide-white/5">
                {wonAuctionsList?.length > 0 ? wonAuctionsList.map((auction) => (
                  <AuctionRow key={auction._id} auction={auction} />
                )) : (
                  <div className="py-20 text-center">
                    <div className="text-5xl mb-4">🏆</div>
                    <p className="text-white/50 mb-4">You haven't won any auctions yet</p>
                    <Link to="/auctions" className="btn-primary inline-block">Start Bidding</Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
