import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchAuctions, setFilters } from '../redux/slices/auctionSlice';
import AuctionCard from '../components/AuctionCard';
import { getSocket } from '../services/socket';
import { updateAuctionBid } from '../redux/slices/auctionSlice';

const CATEGORIES = ['All', 'Electronics', 'Art', 'Jewelry', 'Collectibles', 'Fashion', 'Vehicles', 'Real Estate', 'Other'];
const STATUSES = [
  { value: 'active', label: '🟢 Active' },
  { value: 'ended', label: '🔴 Ended' },
];
const SORTS = [
  { value: '-createdAt', label: 'Newest' },
  { value: 'endTime', label: 'Ending Soon' },
  { value: 'currentPrice', label: 'Price: Low' },
  { value: '-currentPrice', label: 'Price: High' },
  { value: '-bids', label: 'Most Bids' },
];

const AuctionsPage = () => {
  const dispatch = useDispatch();
  const { list, loading, total, pages, currentPage, filters } = useSelector((s) => s.auctions);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const categoryFromUrl = searchParams.get('category');

  useEffect(() => {
    if (categoryFromUrl && categoryFromUrl !== filters.category) {
      dispatch(setFilters({ category: categoryFromUrl }));
    }
  }, [categoryFromUrl]);

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: 12,
      sort: filters.sort,
      status: filters.status,
    };
    if (filters.category !== 'All') params.category = filters.category;
    if (search.trim()) params.search = search.trim();

    dispatch(fetchAuctions(params));
  }, [filters, currentPage]);

  // Listen for real-time bid updates on list
  useEffect(() => {
    const socket = getSocket();
    socket.on('bid_update', (data) => {
      dispatch(updateAuctionBid(data));
    });
    return () => socket.off('bid_update');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {
      page: 1,
      limit: 12,
      sort: filters.sort,
      status: filters.status,
    };
    if (filters.category !== 'All') params.category = filters.category;
    if (search.trim()) params.search = search.trim();
    dispatch(fetchAuctions(params));
  };

  const handleFilterChange = (key, value) => {
    dispatch(setFilters({ [key]: value }));
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-4xl font-bold text-white mb-2">
            {filters.status === 'active' ? (
              <>
                <span className="inline-block w-2.5 h-2.5 bg-red-500 rounded-full mr-3 animate-pulse" />
                Live Auctions
              </>
            ) : 'Ended Auctions'}
          </h1>
          <p className="text-white/40">
            {total > 0 ? `${total} auction${total !== 1 ? 's' : ''} found` : 'No auctions found'}
          </p>
        </motion.div>

        {/* Search + Filter bar */}
        <div className="glass rounded-2xl p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search auctions..."
                  className="input-field pl-11 text-sm"
                />
              </div>
              <button type="submit" className="btn-primary px-4 py-2 text-sm">Search</button>
            </form>

            {/* Sort */}
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="input-field text-sm w-full md:w-40"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value} className="bg-obsidian-900">{s.label}</option>
              ))}
            </select>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn-ghost text-sm px-4 flex items-center gap-2 ${showFilters ? 'text-gold-400 border-gold-500/30' : ''}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
              </svg>
              Filters
            </button>
          </div>

          {/* Expanded filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-4 border-t border-white/5 mt-4 space-y-4">
                  {/* Status */}
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-white/40 w-16 shrink-0">Status</span>
                    <div className="flex gap-2">
                      {STATUSES.map((s) => (
                        <button
                          key={s.value}
                          onClick={() => handleFilterChange('status', s.value)}
                          className={`px-4 py-1.5 rounded-xl text-sm transition-all ${
                            filters.status === s.value
                              ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30'
                              : 'glass text-white/50 hover:text-white'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleFilterChange('category', cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0 ${
                filters.category === cat
                  ? 'bg-gold-500 text-obsidian-950 font-semibold'
                  : 'glass text-white/60 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="card h-72 shimmer rounded-2xl" />
            ))}
          </div>
        ) : list.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {list.map((auction, i) => (
                <AuctionCard key={auction._id} auction={auction} index={i} />
              ))}
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  disabled={currentPage === 1}
                  onClick={() => dispatch(fetchAuctions({ ...filters, page: currentPage - 1, limit: 12 }))}
                  className="btn-ghost px-4 py-2 text-sm disabled:opacity-40"
                >
                  ← Prev
                </button>
                {[...Array(pages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => dispatch(fetchAuctions({ ...filters, page: i + 1, limit: 12 }))}
                    className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${
                      currentPage === i + 1
                        ? 'bg-gold-500 text-obsidian-950'
                        : 'glass text-white/60 hover:text-white'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  disabled={currentPage === pages}
                  onClick={() => dispatch(fetchAuctions({ ...filters, page: currentPage + 1, limit: 12 }))}
                  className="btn-ghost px-4 py-2 text-sm disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-white mb-2">No auctions found</h3>
            <p className="text-white/40">Try adjusting your filters or search terms</p>
            <button
              onClick={() => {
                dispatch(setFilters({ category: 'All', status: 'active', sort: '-createdAt', search: '' }));
                setSearch('');
              }}
              className="btn-ghost mt-6 text-sm"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionsPage;
