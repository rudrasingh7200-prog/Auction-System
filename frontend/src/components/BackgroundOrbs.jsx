import React from 'react';

const BackgroundOrbs = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
    <div
      className="bg-orb w-96 h-96 opacity-10"
      style={{
        background: 'radial-gradient(circle, #fbbf24, transparent)',
        top: '-10%',
        right: '10%',
      }}
    />
    <div
      className="bg-orb w-80 h-80 opacity-8"
      style={{
        background: 'radial-gradient(circle, #6d28d9, transparent)',
        bottom: '20%',
        left: '-5%',
      }}
    />
    <div
      className="bg-orb w-64 h-64 opacity-6"
      style={{
        background: 'radial-gradient(circle, #0891b2, transparent)',
        top: '50%',
        right: '5%',
      }}
    />
    {/* Grid overlay */}
    <div
      className="absolute inset-0 opacity-5"
      style={{
        backgroundImage: `linear-gradient(rgba(251,191,36,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(251,191,36,0.3) 1px, transparent 1px)`,
        backgroundSize: '60px 60px',
      }}
    />
  </div>
);

export default BackgroundOrbs;
