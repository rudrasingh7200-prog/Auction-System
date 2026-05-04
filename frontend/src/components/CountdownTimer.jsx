import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TimeUnit = ({ value, label }) => (
  <div className="flex flex-col items-center">
    <AnimatePresence mode="wait">
      <motion.div
        key={value}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="glass rounded-xl px-3 py-2 min-w-[60px] text-center"
      >
        <span className="font-mono text-2xl font-bold text-gold-400">
          {String(value).padStart(2, '0')}
        </span>
      </motion.div>
    </AnimatePresence>
    <span className="text-xs text-white/40 mt-1 uppercase tracking-wider">{label}</span>
  </div>
);

const CountdownTimer = ({ endTime, onExpire, className = '' }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [expired, setExpired] = useState(false);
  const [urgent, setUrgent] = useState(false);

  useEffect(() => {
    const calculate = () => {
      const end = new Date(endTime);
      const now = new Date();
      const diff = end - now;

      if (diff <= 0) {
        setExpired(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        if (onExpire) onExpire();
        return;
      }

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      setUrgent(diff < 3600000);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  if (expired) {
    return (
      <div className={`text-center ${className}`}>
        <div className="glass-gold rounded-2xl p-4">
          <p className="text-gold-400 font-semibold text-lg">⚡ Auction Ended</p>
          <p className="text-white/50 text-sm mt-1">This auction has concluded</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {urgent && (
        <motion.p
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="text-red-400 text-xs font-medium text-center mb-2"
        >
          ⚠️ Ending soon!
        </motion.p>
      )}
      <div className={`flex items-start justify-center gap-3 ${urgent ? 'text-red-400' : ''}`}>
        {timeLeft.days > 0 && <TimeUnit value={timeLeft.days} label="Days" />}
        <TimeUnit value={timeLeft.hours} label="Hours" />
        <div className="text-gold-400 text-2xl font-bold mt-2">:</div>
        <TimeUnit value={timeLeft.minutes} label="Mins" />
        <div className="text-gold-400 text-2xl font-bold mt-2">:</div>
        <TimeUnit value={timeLeft.seconds} label="Secs" />
      </div>
    </div>
  );
};

export default CountdownTimer;
