import React from 'react';

const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  return (
    <div className={`${sizes[size]} border-gold-500/20 border-t-gold-500 rounded-full animate-spin ${className}`} />
  );
};

export const PageLoader = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-4">
    <LoadingSpinner size="lg" />
    <p className="text-white/40 text-sm animate-pulse">Loading...</p>
  </div>
);

export default LoadingSpinner;
