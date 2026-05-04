import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchAuction, clearCurrentAuction, updateAuctionBid, endAuction } from '../redux/slices/auctionSlice';
import { fetchAuctionBids, addBidToHistory } from '../redux/slices/bidSlice';
import { joinAuction, leaveAuction, getSocket } from '../services/socket';
import CountdownTimer from '../components/CountdownTimer';
import BidPanel from '../components/BidPanel';
import BidHistory from '../components/BidHistory';
import ThreeViewer from '../components/ThreeViewer';
import { PageLoader } from '../components/LoadingSpinner';
import { auctionAPI } from '../services/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const AuctionDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentAuction: auction, loading } = useSelector((s) => s.auctions);
  const { auctionBids } = useSelector((s) => s.bids);
  const { user, isAuthenticated, token } = useSelector((s) => s.auth);
  const [selectedImage, setSelectedImage] = useState(0);
  const [watching, setWatching] = useState(false);
  const [tab, setTab] = useState('bids');

  useEffect(() => {
    dispatch(fetchAuction(id));
    dispatch(fetchAuctionBids({ auctionId: id }));
    joinAuction(id);

    const socket = getSocket();

    socket.on('bid_update', (data) => {
      if (data.auctionId === id) {
        dispatch(updateAuctionBid(data));
        if (data.bid) dispatch(addBidToHistory(data.bid));
      }
    });

    socket.on('auction_ended', (data) => {
      if (data.auctionId === id) {
        dispatch(endAuction(data));
        toast('⚡ Auction has ended!', { icon: '🏁' });
        dispatch(fetchAuction(id));
      }
    });

    socket.on('bid_error', (data) => {
      toast.error(data.message);
    });

    socket.on('bid_success', (data) => {
      toast.success(data.message);
    });

    socket.on('outbid', (data) => {
      if (data.auctionId === id) {
        toast.error(`You've been outbid on "${data.auctionTitle}"! New bid: $${data.newAmount}`);
      }
    });

    return () => {
      leaveAuction(id);
      socket.off('bid_update');
      socket.off('auction_ended');
      socket.off('bid_error');
      socket.off('bid_success');
      socket.off('outbid');
      dispatch(clearCurrentAuction());
    };
  }, [id]);

  const handleToggleWatch = async () => {
    if (!isAuthenticated) { toast.error('Sign in to watch'); return; }
    try {
      const res = await auctionAPI.toggleWatch(id);
      setWatching(res.data.watching);
      toast.success(res.data.watching ? 'Added to watchlist' : 'Removed from watchlist');
    } catch {
      toast.error('Failed to update watchlist');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this auction?')) return;
    try {
      await auctionAPI.delete(id);
      toast.success('Auction deleted');
      navigate('/auctions');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading || !auction) return <PageLoader />;

  const isSeller = user?._id === auction.seller?._id;
  const isEnded = auction.status === 'ended' || new Date(auction.endTime) < new Date();
  const images = auction.images?.length > 0 ? auction.images : [{ url: `https://picsum.photos/seed/${id}/800/600` }];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-white/40 mb-6">
          <Link to="/" className="hover:text-white/70 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/auctions" className="hover:text-white/70 transition-colors">Auctions</Link>
          <span>/</span>
          <span className="text-white/70 truncate max-w-48">{auction.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT — Images + 3D + Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Main image */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl overflow-hidden"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <motion.img
                  key={selectedImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  src={images[selectedImage]?.url}
                  alt={auction.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = `https://picsum.photos/seed/${id}/800/600`; }}
                />
                {/* Status overlay */}
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className={`badge text-xs px-3 py-1.5 ${
                    isEnded
                      ? 'bg-gray-500/80 text-gray-200'
                      : 'bg-green-500/20 text-green-400 border border-green-500/30'
                  }`}>
                    {isEnded ? '🔴 Ended' : '🟢 Live'}
                  </span>
                  <span className="badge glass text-white/70 text-xs px-3 py-1.5">{auction.category}</span>
                </div>
                {/* Actions top-right */}
                <div className="absolute top-4 right-4 flex gap-2">
                  <button
                    onClick={handleToggleWatch}
                    className={`glass p-2 rounded-xl transition-all ${watching ? 'text-gold-400' : 'text-white/50'}`}
                    title={watching ? 'Unwatch' : 'Watch'}
                  >
                    <svg className="w-5 h-5" fill={watching ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                  {isSeller && !isEnded && auction.bids?.length === 0 && (
                    <button onClick={handleDelete} className="glass p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-all">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                        selectedImage === i ? 'border-gold-500' : 'border-white/10'
                      }`}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* 3D Viewer */}
            <ThreeViewer category={auction.category} className="" />

            {/* Tabs: Bids | Details */}
            <div className="glass rounded-2xl overflow-hidden">
              <div className="flex border-b border-white/5">
                {['bids', 'details', 'seller'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`flex-1 py-3 text-sm font-medium capitalize transition-all ${
                      tab === t
                        ? 'text-gold-400 border-b-2 border-gold-500'
                        : 'text-white/40 hover:text-white/70'
                    }`}
                  >
                    {t === 'bids' ? `🔨 Bids (${auctionBids.length})` : t === 'details' ? '📋 Details' : '👤 Seller'}
                  </button>
                ))}
              </div>

              <div className="p-5">
                {tab === 'bids' && (
                  <BidHistory bids={auctionBids} currentUserId={user?._id} />
                )}

                {tab === 'details' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm text-white/40 mb-2">Description</h3>
                      <p className="text-white/80 leading-relaxed">{auction.description}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                      {[
                        { label: 'Condition', value: auction.condition || 'N/A' },
                        { label: 'Category', value: auction.category },
                        { label: 'Location', value: auction.location || 'Not specified' },
                        { label: 'Shipping', value: auction.shipping || 'N/A' },
                        { label: 'Starting Price', value: `$${auction.startingPrice?.toFixed(2)}` },
                        { label: 'Views', value: auction.views || 0 },
                      ].map((item) => (
                        <div key={item.label} className="glass rounded-xl p-3">
                          <p className="text-xs text-white/40 mb-1">{item.label}</p>
                          <p className="text-sm text-white font-medium">{item.value}</p>
                        </div>
                      ))}
                    </div>
                    {auction.tags?.length > 0 && (
                      <div>
                        <p className="text-sm text-white/40 mb-2">Tags</p>
                        <div className="flex flex-wrap gap-2">
                          {auction.tags.map((tag) => (
                            <span key={tag} className="badge glass text-white/50 text-xs px-3 py-1">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {tab === 'seller' && (
                  <div className="flex items-start gap-4">
                    <img
                      src={auction.seller?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${auction.seller?.name}`}
                      alt={auction.seller?.name}
                      className="w-16 h-16 rounded-2xl object-cover bg-obsidian-800"
                    />
                    <div>
                      <h3 className="font-semibold text-white text-lg">{auction.seller?.name}</h3>
                      <p className="text-white/40 text-sm mt-1">{auction.seller?.bio || 'No bio provided'}</p>
                      <p className="text-xs text-white/30 mt-2">
                        Member since {auction.seller?.createdAt
                          ? formatDistanceToNow(new Date(auction.seller.createdAt), { addSuffix: true })
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT — Bid panel + timer */}
          <div className="space-y-5">
            {/* Title + price */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass rounded-2xl p-6"
            >
              <h1 className="font-display text-2xl font-bold text-white mb-2 leading-tight">
                {auction.title}
              </h1>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="price-tag text-4xl">${auction.currentPrice?.toFixed(2)}</span>
                <span className="text-white/40 text-sm">current bid</span>
              </div>

              {auction.highestBidder && (
                <div className="flex items-center gap-2 mb-4">
                  <img
                    src={auction.highestBidder?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${auction.highestBidder?.name}`}
                    alt=""
                    className="w-6 h-6 rounded-full"
                  />
                  <span className="text-sm text-white/60">
                    Leading: <span className="text-gold-400 font-medium">
                      {auction.highestBidder?._id === user?._id ? 'You' : auction.highestBidder?.name}
                    </span>
                  </span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="glass rounded-xl p-2">
                  <p className="text-lg font-bold text-white">{auctionBids.length || auction.bids?.length || 0}</p>
                  <p className="text-xs text-white/40">Bids</p>
                </div>
                <div className="glass rounded-xl p-2">
                  <p className="text-lg font-bold text-white">{auction.watchers?.length || 0}</p>
                  <p className="text-xs text-white/40">Watchers</p>
                </div>
                <div className="glass rounded-xl p-2">
                  <p className="text-lg font-bold text-white">{auction.views || 0}</p>
                  <p className="text-xs text-white/40">Views</p>
                </div>
              </div>
            </motion.div>

            {/* Countdown */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-white/50 mb-4 text-center uppercase tracking-wider">
                {isEnded ? 'Auction Ended' : 'Time Remaining'}
              </h3>
              <CountdownTimer
                endTime={auction.endTime}
                onExpire={() => dispatch(fetchAuction(id))}
              />
            </motion.div>

            {/* Bid Panel */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <BidPanel auction={auction} />
            </motion.div>

            {/* Buy Now if set */}
            {auction.buyNowPrice && !isEnded && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-gold rounded-2xl p-4 text-center"
              >
                <p className="text-sm text-white/50 mb-1">Buy It Now</p>
                <p className="price-tag text-2xl mb-3">${auction.buyNowPrice?.toFixed(2)}</p>
                <button className="btn-primary w-full text-sm py-3">⚡ Buy Now</button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionDetailPage;
