import React from 'react';
import { motion } from 'framer-motion';

export default function PageLoader() {
  return (
    <div className="fixed inset-0 bg-[#FEFCF7] flex flex-col items-center justify-center z-[9999]">
      <div className="font-serif text-3xl text-maroon tracking-widest mb-8 font-light">
        Vivah<span className="text-gold">.</span>
      </div>
      <div className="flex gap-2.5">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-gold"
            animate={{ y: [0, -10, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1, delay: i * 0.15, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
    </div>
  );
}
