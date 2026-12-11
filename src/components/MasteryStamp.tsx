import React from 'react';
import { motion } from 'motion/react';

/** A rubber stamp that thumps down when a movement is mastered. */
export const MasteryStamp: React.FC<{ label: string; className?: string }> = ({ label, className = '' }) => (
  <motion.span
    initial={{ scale: 1.9, opacity: 0, rotate: -24 }}
    animate={{ scale: 1, opacity: 1, rotate: -7 }}
    transition={{ type: 'spring', stiffness: 380, damping: 20 }}
    className={`inline-block border-[3px] border-double border-accent px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent ${className}`}
  >
    {label}
  </motion.span>
);
