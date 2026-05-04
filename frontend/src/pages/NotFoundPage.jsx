import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center px-4 pt-20">
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center max-w-md"
    >
      <div className="font-display text-9xl font-bold gradient-text mb-4">404</div>
      <h1 className="font-display text-3xl font-bold text-white mb-3">Page Not Found</h1>
      <p className="text-white/40 mb-8">The page you're looking for doesn't exist or has been moved.</p>
      <div className="flex gap-3 justify-center">
        <Link to="/" className="btn-primary px-6 py-3">Go Home</Link>
        <Link to="/auctions" className="btn-ghost px-6 py-3">Browse Auctions</Link>
      </div>
    </motion.div>
  </div>
);

export default NotFoundPage;
