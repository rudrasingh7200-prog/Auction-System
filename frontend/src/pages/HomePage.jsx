import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAuctions } from '../redux/slices/auctionSlice';
import AuctionCard from '../components/AuctionCard';

const StatCard = ({ value, label, icon }) => (
  <motion.div
    whileHover={{ y: -4 }}
    className="glass rounded-2xl p-6 text-center"
  >
    <div className="text-3xl mb-2">{icon}</div>
    <div className="font-display text-3xl font-bold gradient-text">{value}</div>
    <div className="text-white/50 text-sm mt-1">{label}</div>
  </motion.div>
);

const CategoryPill = ({ label, icon, to }) => (
  <Link
    to={`/auctions?category=${label}`}
    className="glass hover:glass-gold rounded-2xl p-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105 cursor-pointer"
  >
    <span className="text-3xl">{icon}</span>
    <span className="text-sm text-white/70 font-medium">{label}</span>
  </Link>
);

const HomePage = () => {
  const dispatch = useDispatch();
  const { list: auctions, loading } = useSelector((s) => s.auctions);
  const { isAuthenticated } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchAuctions({ status: 'active', limit: 6, sort: '-createdAt' }));
  }, []);

  const categories = [
    { label: 'Electronics', icon: '💻' },
    { label: 'Art', icon: '🎨' },
    { label: 'Jewelry', icon: '💍' },
    { label: 'Collectibles', icon: '🏺' },
    { label: 'Fashion', icon: '👗' },
    { label: 'Vehicles', icon: '🚗' },
    { label: 'Real Estate', icon: '🏠' },
    { label: 'Other', icon: '📦' },
  ];

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-8">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm text-white/60">Live auctions happening now</span>
            </div>

            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-none">
              <span className="text-white">Bid. Win.</span>
              <br />
              <span className="gradient-text text-shadow-gold">Own It.</span>
            </h1>

            <p className="text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
              The premier destination for exclusive auctions. From rare collectibles to luxury items — 
              compete, bid, and claim what's yours in real-time.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link to="/auctions" className="btn-primary text-lg px-8 py-4 inline-block">
                  Browse Auctions 🔨
                </Link>
              </motion.div>
              {!isAuthenticated && (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link to="/register" className="btn-ghost text-lg px-8 py-4 inline-block">
                    Start Selling →
                  </Link>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Floating price tags */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="absolute left-4 top-1/3 hidden lg:block"
          >
            <div className="glass-gold rounded-2xl p-4">
              <p className="text-xs text-white/40">Vintage Watch</p>
              <p className="price-tag text-xl">$12,500</p>
              <p className="text-xs text-green-400">↑ 23 bids</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="absolute right-4 top-1/4 hidden lg:block"
          >
            <div className="glass-gold rounded-2xl p-4">
              <p className="text-xs text-white/40">Abstract Art</p>
              <p className="price-tag text-xl">$8,200</p>
              <div className="flex items-center gap-1 mt-1">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse" />
                <p className="text-xs text-red-400">Ending soon</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <svg className="w-6 h-6 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard value="10K+" label="Active Users" icon="👥" />
            <StatCard value="$2.4M" label="Total Sales" icon="💰" />
            <StatCard value="500+" label="Live Auctions" icon="🔴" />
            <StatCard value="99.9%" label="Satisfaction" icon="⭐" />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="section-title gradient-text mb-3">Browse Categories</h2>
            <p className="text-white/40">Find exactly what you're looking for</p>
          </motion.div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <CategoryPill {...cat} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Auctions */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-10"
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                <span className="text-red-400 text-sm font-medium uppercase tracking-wider">Live Now</span>
              </div>
              <h2 className="section-title text-white">Featured Auctions</h2>
            </div>
            <Link to="/auctions" className="btn-ghost text-sm py-2">
              View All →
            </Link>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card h-80 shimmer" />
              ))}
            </div>
          ) : auctions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {auctions.slice(0, 6).map((auction, i) => (
                <AuctionCard key={auction._id} auction={auction} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔨</div>
              <p className="text-white/50 text-lg">No auctions yet. Be the first to list!</p>
              {isAuthenticated && (
                <Link to="/auctions/create" className="btn-primary inline-block mt-6">
                  Create Auction
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-gold rounded-3xl p-12 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 opacity-5"
              style={{
                backgroundImage: 'radial-gradient(circle at 50% 50%, #fbbf24 0%, transparent 70%)',
              }}
            />
            <div className="relative z-10">
              <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
                Ready to Start Bidding?
              </h2>
              <p className="text-white/50 text-lg mb-8 max-w-lg mx-auto">
                Join thousands of collectors and sellers. Create your account and dive into the world of premium auctions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {isAuthenticated ? (
                  <>
                    <Link to="/auctions" className="btn-primary text-lg px-8 py-4">
                      Browse Auctions
                    </Link>
                    <Link to="/auctions/create" className="btn-ghost text-lg px-8 py-4">
                      List an Item
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className="btn-primary text-lg px-8 py-4">
                      Create Free Account
                    </Link>
                    <Link to="/auctions" className="btn-ghost text-lg px-8 py-4">
                      Explore First
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="glass-dark border-t border-white/5 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-obsidian-950" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="font-display font-bold gradient-text">AuctionVault</span>
          </div>
          <p className="text-white/30 text-sm">© 2024 AuctionVault. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-white/30">
            <a href="#" className="hover:text-white/60 transition-colors">Terms</a>
            <a href="#" className="hover:text-white/60 transition-colors">Privacy</a>
            <a href="#" className="hover:text-white/60 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
